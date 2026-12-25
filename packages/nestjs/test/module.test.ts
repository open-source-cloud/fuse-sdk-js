import 'reflect-metadata';
import { FuseClient } from '@open-source-cloud/fuse';
import type { Infer, StepContext } from '@open-source-cloud/fuse';
import { Inject, Injectable, Logger, Module, Scope } from '@nestjs/common';
import type { INestApplication, Type } from '@nestjs/common';
import { ExpressAdapter } from '@nestjs/platform-express';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { z } from 'zod';
import { fakeEngine } from '../../fuse/test/fake-engine.js';
import { FuseModule, FusePackage, FuseStep, FuseSteps } from '../src/index.js';
import type { FuseModuleOptions, FuseModuleSettings } from '../src/index.js';

const Charge = z.object({ customer: z.string(), cents: z.int() });

@Injectable()
class Bank {
  charge = (cents: number, key: string) => `${key}:${cents}`;
}

@Injectable()
class Billing {
  constructor(@Inject(Bank) private readonly bank: Bank) {}

  @FuseStep('charge', { input: Charge, output: { receipt: 'string' } })
  async charge(input: Infer<typeof Charge>, { stepKey }: StepContext) {
    return { receipt: this.bank.charge(input.cents, stepKey) };
  }

  notAStep() {}
}

@FusePackage('acme/stock')
@Injectable()
class Stock {
  @FuseStep('reserve')
  reserve() {
    return { ok: true };
  }
}

@Module({ providers: [Bank, Billing, Stock] })
class Shop {}

let engine: Awaited<ReturnType<typeof fakeEngine>>;
let app: INestApplication | undefined;
beforeEach(async () => {
  Logger.overrideLogger(false);
  engine = await fakeEngine();
});
afterEach(async () => {
  await app?.close();
  app = undefined;
  await engine.close();
});

async function start(
  options: Partial<FuseModuleOptions & FuseModuleSettings>,
  providers: Type[] = [],
  adapter: ExpressAdapter | FastifyAdapter = new ExpressAdapter(),
) {
  const module = await Test.createTestingModule({
    imports: [FuseModule.forRoot({ url: engine.url, package: 'acme/erp', ...options }), Shop],
    providers,
  }).compile();
  app = module.createNestApplication(adapter as ExpressAdapter);
  await app.listen(0, '127.0.0.1');
  return app;
}

test('finds the steps and groups them by package', async () => {
  const packages = (await start({ worker: false })).get(FuseSteps).packages();
  expect(packages.map((pkg) => [pkg.id, [...pkg.steps.keys()]])).toEqual([
    ['acme/erp', ['charge']],
    ['acme/stock', ['reserve']],
  ]);
  expect(engine.calls).toHaveLength(0);
});

test('a worker does the steps with the services of the application', async () => {
  engine.add('charge', { customer: 'Ana', cents: 500 });
  await start({ worker: { concurrency: 2 } });
  await vi.waitFor(() => expect(engine.called('result')).toHaveLength(1));
  expect(engine.called('result')[0]!.body.data).toEqual({ receipt: 'key-1:500' });
  expect(new Set(engine.called('take').map((call) => call.body.packageId))).toEqual(
    new Set(['acme/erp', 'acme/stock']),
  );
});

test('closing the application waits for the steps in progress', async () => {
  let release!: () => void;
  @Injectable()
  class Slow {
    @FuseStep('slow')
    slow() {
      return new Promise<void>((resolve) => (release = resolve));
    }
  }
  engine.add('slow');
  const running = await start({ worker: true }, [Slow]);
  await vi.waitFor(() => expect(release).toBeDefined());
  const closed = running.close();
  setTimeout(release, 50);
  await closed;
  app = undefined;
  expect(engine.called('result')).toHaveLength(1);
});

test('registers the packages when asked', async () => {
  await start({ register: true, worker: false });
  expect(
    engine.calls.map((call) => [call.method, call.path, call.body.functions[0].metadata.transport]),
  ).toEqual([
    ['PUT', '/v1/packages/acme%2Ferp', 'pull'],
    ['PUT', '/v1/packages/acme%2Fstock', 'pull'],
  ]);
});

describe.each([
  ['Express', () => new ExpressAdapter()],
  ['Fastify', () => new FastifyAdapter()],
])('over HTTP with %s', (_, adapter) => {
  test('answers the engine and nobody else', async () => {
    const url = await (await start({ httpPath: 'fuse', httpToken: 'secret' }, [], adapter())).getUrl();
    const send = (token: string) =>
      fetch(`${url}/fuse/execute`, {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          packageId: 'acme/erp',
          functionId: 'charge',
          workflowId: 'w',
          execId: 'e',
          stepKey: 'k',
          input: { customer: 'Ana', cents: 1 },
        }),
      });
    const response = await send('secret');
    expect([response.status, await response.json()]).toEqual([
      200,
      { status: 'success', data: { receipt: 'k:1' } },
    ]);
    expect((await send('wrong')).status).toBe(401);
    expect(engine.calls).toHaveLength(0);
  });
});

test('takes its options from other providers', async () => {
  const module = await Test.createTestingModule({
    imports: [
      FuseModule.forRootAsync({ useFactory: async () => ({ url: engine.url, package: 'p', worker: false }) }),
      Shop,
    ],
  }).compile();
  app = module.createNestApplication();
  await app.init();
  expect(app.get(FuseClient)).toBeInstanceOf(FuseClient);
});

test('says what is wrong with a step that cannot work', async () => {
  @Injectable({ scope: Scope.REQUEST })
  class PerRequest {
    @FuseStep('x')
    x() {}
  }
  await expect(start({ worker: true }, [PerRequest])).rejects.toThrow(
    'PerRequest.x needs a provider with the default scope',
  );
  await app?.close().catch(() => undefined);
  app = undefined;
  await expect(start({ httpPath: 'fuse' })).rejects.toThrow('httpToken');
});

test('the decorator checks the method against its shapes', () => {
  class Wrong {
    // @ts-expect-error the input has a string, not a number
    @FuseStep('x', { input: { a: 'string' } })
    x(_input: { a: number }) {}
  }
  expect(Wrong).toBeDefined();
});
