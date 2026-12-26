import { definePackage, FuseWorker, step } from '@open-source-cloud/fuse';
import type { Step, WorkerOptions } from '@open-source-cloud/fuse';
import { afterEach, expect, test, vi } from 'vitest';
import { z } from 'zod';
import { client, unique, workflow } from './support.js';

const workers: FuseWorker[] = [];
afterEach(() => Promise.all(workers.splice(0).map((worker) => worker.stop())));

async function start(steps: Step[], options: WorkerOptions = {}, id = unique('test/sdk')) {
  const pkg = definePackage({ id, steps });
  await client.registerPackage(pkg);
  const worker = new FuseWorker(client, pkg, { logger: { warn() {}, error: console.error }, ...options });
  workers.push(worker);
  worker.run().catch(console.error);
  return { id, worker };
}

test('values of every type arrive as they were sent', async () => {
  const input = z.object({
    text: z.string(),
    whole: z.int(),
    decimal: z.number(),
    yes: z.boolean(),
    thing: z.object({ a: z.object({ b: z.number() }) }),
    texts: z.array(z.string()),
    things: z.array(z.object({ sku: z.string() })),
    none: z.array(z.number()),
    grid: z.array(z.array(z.number())),
    empty: z.string().nullable(),
    either: z.union([z.string(), z.number()]),
  });
  const value = {
    text: 'olá',
    whole: 3,
    decimal: 2.5,
    yes: false,
    thing: { a: { b: 1 } },
    texts: ['a'],
    things: [{ sku: 'x' }],
    none: [],
    grid: [[1, 2], []],
    empty: null,
    either: 7,
  };
  const { id } = await start([step({ id: 'echo', input, output: input, run: (given) => given })]);
  await expect(
    client.runWorkflow(await workflow(`${id}/echo`, Object.keys(value)), { input: value, timeout: 20_000 }),
  ).resolves.toEqual(value);
});

test('a step that fails and runs again has the same key', async () => {
  const keys: string[] = [];
  const retries: number[] = [];
  const { id } = await start([
    step({
      id: 'flaky',
      run: (_, { stepKey, retry }) => {
        keys.push(stepKey);
        retries.push(retry);
        if (keys.length === 1) throw new Error('not yet');
        return { ok: true };
      },
    }),
  ]);
  const flow = await workflow(`${id}/flaky`, [], {
    retry: { maxAttempts: 2, backoff: { type: 'fixed', initialInterval: '50ms', maxInterval: '50ms' } },
  });
  await expect(client.runWorkflow(flow, { timeout: 20_000 })).resolves.toEqual({ ok: true });
  expect(keys[0]).toBeTruthy();
  expect(keys[1]).toBe(keys[0]);
  expect(retries).toEqual([0, 1]);
});

test('another worker does a step that a worker gave back', async () => {
  const began = vi.fn();
  const { id, worker } = await start(
    [step({ id: 'work', run: () => (began(), new Promise<void>(() => undefined)) })],
    { shutdownTimeout: 0 },
  );
  const run = client.runWorkflow(await workflow(`${id}/work`, []), { timeout: 20_000 });
  await vi.waitFor(() => expect(began).toHaveBeenCalled());
  await worker.stop();
  await start([step({ id: 'work', run: () => ({ by: 'second' }) })], {}, id);
  await expect(run).resolves.toEqual({ by: 'second' });
});

test('a step longer than its lease is done once', async () => {
  const slow = vi.fn(() => new Promise<{ ok: true }>((resolve) => setTimeout(resolve, 2500, { ok: true })));
  const steps = [step({ id: 'slow', run: slow })];
  const { id } = await start(steps, { lease: 1000 });
  await start(steps, { lease: 1000 }, id);
  await expect(client.runWorkflow(await workflow(`${id}/slow`, []), { timeout: 20_000 })).resolves.toEqual({
    ok: true,
  });
  expect(slow).toHaveBeenCalledTimes(1);
});

test('cancelling the workflow ends the signal of the step', async () => {
  const began = vi.fn();
  const ended = vi.fn();
  const { id } = await start(
    [
      step({
        id: 'long',
        run: (_, { signal }) => (
          began(),
          new Promise<void>((resolve) => signal.addEventListener('abort', () => (ended(), resolve())))
        ),
      }),
    ],
    { lease: 1000 },
  );
  const { workflowId } = await client.startWorkflow(await workflow(`${id}/long`, []));
  await vi.waitFor(() => expect(began).toHaveBeenCalled(), 10_000);
  await client.cancelWorkflow(workflowId);
  await vi.waitFor(() => expect(ended).toHaveBeenCalled(), 10_000);
  await expect(client.waitForWorkflow(workflowId)).rejects.toMatchObject({ status: 'cancelled' });
});

test('a step takes and returns what its JSON Schema says', async () => {
  const { id } = await start([
    step({
      id: 'total',
      input: {
        type: 'object',
        properties: {
          prices: { type: 'array', items: { type: 'number', minimum: 0 } },
          discount: { type: 'number', default: 1 },
          note: { type: 'string' },
        },
        required: ['prices'],
      },
      output: { type: 'object', properties: { total: { type: 'number' } }, required: ['total'] },
      run: ({ prices, discount }) => ({ total: prices.reduce((sum, price) => sum + price, 0) - discount }),
    }),
  ]);
  const total = await workflow(`${id}/total`, ['prices', 'discount', 'note']);
  await expect(client.runWorkflow(total, { input: { prices: [2.5, 3] }, timeout: 20_000 })).resolves.toEqual({
    total: 4.5,
  });
  await expect(client.runWorkflow(total, { input: { prices: [-1] }, timeout: 20_000 })).rejects.toThrow(
    'invalid input: prices.0: must be at least 0',
  );
});
