import { setTimeout as wait } from 'node:timers/promises';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { definePackage, FuseClient, FuseWorker, step } from '../src/index.js';
import type { Step, WorkerOptions } from '../src/index.js';
import { fakeEngine } from './fake-engine.js';

let engine: Awaited<ReturnType<typeof fakeEngine>>;
let worker: FuseWorker;
const logger = { warn: vi.fn(), error: vi.fn() };

beforeEach(async () => {
  vi.clearAllMocks();
  engine = await fakeEngine();
});
afterEach(async () => {
  await worker.stop();
  await engine.close();
});

function start(steps: Step[], options: WorkerOptions = {}) {
  worker = new FuseWorker(
    new FuseClient({ url: engine.url, apiKey: 'k' }),
    definePackage({ id: 'acme/erp', steps }),
    { logger, name: 'w', ...options },
  );
  const run = worker.run();
  run.catch(() => undefined);
  return run;
}
const results = () => engine.called('result').map((call) => call.body);
const until = (check: () => void) => vi.waitFor(check, { timeout: 5000, interval: 5 });

test('does a step and sends its output', async () => {
  const order = step({
    id: 'find-order',
    input: { orderId: 'string' },
    output: { total: 'number' },
    run: ({ orderId }) => ({ total: Number(orderId) / 10 }),
  });
  engine.add('find-order', { orderId: '1205' });
  start([order], { concurrency: 3 });
  await until(() =>
    expect(results()).toEqual([{ status: 'success', data: { total: 120.5 }, leaseToken: 'lease-1' }]),
  );
  expect(engine.calls[0]).toMatchObject({
    path: '/v1/worker/take',
    headers: { authorization: 'Bearer k' },
    body: {
      packageId: 'acme/erp',
      functionIds: ['find-order'],
      max: 3,
      wait: '15000ms',
      lease: '60000ms',
      worker: 'w',
    },
  });
});

test('gives the step what identifies it, and the execId as key when the engine is older', async () => {
  const seen: unknown[] = [];
  const spy = step({
    id: 'spy',
    run: (_, { stepKey, execId, workflowId, retry }) =>
      void seen.push({ stepKey, execId, workflowId, retry }),
  });
  engine.add('spy', {}, { retry: 2 });
  engine.add('spy', {}, { stepKey: undefined });
  start([spy]);
  await until(() => expect(results()).toHaveLength(2));
  expect(seen).toEqual([
    { stepKey: 'key-1', execId: 'exec-1', workflowId: 'w1', retry: 2 },
    { stepKey: 'exec-2', execId: 'exec-2', workflowId: 'w1', retry: 0 },
  ]);
});

test('an error, a wrong input, a wrong output and an unknown step fail the step', async () => {
  start([
    step({
      id: 'throws',
      run: () => {
        throw new Error('no stock');
      },
    }),
    step({ id: 'typed', input: { n: 'integer' }, output: { n: 'integer' }, run: ({ n }) => ({ n: n / 2 }) }),
  ]);
  engine.add('throws');
  engine.add('typed', { n: 'x' });
  engine.add('typed', { n: 1 });
  engine.add('other');
  await until(() => expect(results()).toHaveLength(4));
  expect(results().map((result) => [result.status, result.data.error])).toEqual([
    ['error', 'no stock'],
    ['error', 'invalid input: n: must be integer'],
    ['error', 'invalid output: n: must be integer'],
    ['error', 'the package acme/erp of this program has no step other'],
  ]);
});

test('never does more steps at once than its concurrency', async () => {
  let now = 0;
  let most = 0;
  const slow = step({
    id: 'slow',
    run: async () => {
      most = Math.max(most, ++now);
      await wait(20);
      now--;
    },
  });
  for (let i = 0; i < 9; i++) engine.add('slow');
  start([slow], { concurrency: 3 });
  await until(() => expect(results()).toHaveLength(9));
  expect(most).toBe(3);
});

test('keeps a step that takes longer than its lease', async () => {
  engine.add('slow');
  start([step({ id: 'slow', run: () => wait(1300, { ok: true }) })]);
  await until(() => expect(results()).toHaveLength(1));
  expect(engine.called('heartbeat').length).toBeGreaterThanOrEqual(2);
  expect(engine.called('heartbeat')[0]!.body).toEqual({ leaseToken: 'lease-1', lease: '1200ms' });
});

test('ends the signal of a step that is not its own any more, and sends no result', async () => {
  engine.next('heartbeat', { status: 409, body: { code: 'LEASE_LOST', message: 'lost' } });
  engine.add('slow');
  const ended = vi.fn();
  start([
    step({
      id: 'slow',
      run: (_, { signal }) =>
        new Promise<void>((resolve) => signal.addEventListener('abort', () => (ended(), resolve()))),
    }),
  ]);
  await until(() => expect(ended).toHaveBeenCalled());
  await until(() => expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('was not used')));
  expect(results()).toHaveLength(0);
  expect(engine.called('release')).toHaveLength(0);
});

test('repeats a result that did not arrive', async () => {
  engine.next('result', 'drop', { status: 503 });
  engine.add('ok');
  start([step({ id: 'ok', run: () => ({ a: 1 }) })]);
  await until(() => expect(results()).toHaveLength(3));
  expect(new Set(results().map((result) => JSON.stringify(result))).size).toBe(1);
});

test('fails the step when the engine refuses its result, or when it is not JSON', async () => {
  engine.next('result', { status: 400, body: { message: 'bad file' } });
  engine.add('ok');
  engine.add('big');
  start([step({ id: 'ok', run: () => ({}) }), step({ id: 'big', run: () => ({ n: 1n }) })]);
  await until(() => expect(results().filter((result) => result.status === 'error')).toHaveLength(2));
  expect(results()[1].data.error).toContain('bad file');
  expect(results()[2].data.error).toContain('BigInt');
});

test('waits for the steps in progress when it stops, and gives back those that do not end', async () => {
  engine.add('quick');
  engine.add('stuck');
  start(
    [
      step({ id: 'quick', run: () => wait(60, {}) }),
      step({ id: 'stuck', run: () => new Promise<void>(() => undefined) }),
    ],
    { concurrency: 2, shutdownTimeout: 150 },
  );
  await until(() => expect(engine.called('take')).toHaveLength(1));
  await wait(20);
  await worker.stop();
  expect(results()).toHaveLength(1);
  expect(engine.called('release').map((call) => call.path)).toEqual(['/v1/worker/tasks/2/release']);
});

test('goes on when the engine is away, and stops when it refuses the worker', async () => {
  engine.next('take', { status: 503 }, 'drop', {
    status: 401,
    body: { code: 'UNAUTHORIZED', message: 'bad key' },
  });
  await expect(start([step({ id: 'ok', run: () => ({}) })])).rejects.toThrow(
    'refused the worker of acme/erp: bad key',
  );
  expect(logger.warn).toHaveBeenCalledTimes(2);
});

test('says that the engine is too old when it has no workers API', async () => {
  engine.next('take', { status: 404 });
  await expect(start([step({ id: 'ok', run: () => ({}) })])).rejects.toThrow('v0.37.0');
});

test('sends files with the result, and only when the step accepts them', async () => {
  const save = step({
    id: 'save',
    input: { file: 'string' },
    run: ({ file }, context) => context.saveFile(file, 'olá'),
  });
  engine.add('save', { file: 'a.txt' });
  engine.add('save', { file: 'a.txt' }, { acceptsFiles: false });
  start([save]);
  await until(() => expect(results()).toHaveLength(2));
  expect(results()[0].files).toEqual([
    { file: 'a.txt', contentBase64: Buffer.from('olá').toString('base64') },
  ]);
  expect(results()[1]).toMatchObject({ status: 'error', data: { error: 'this step cannot save files' } });
});

test('refuses options out of range', () => {
  const client = new FuseClient({ url: engine.url });
  const pkg = definePackage({ id: 'a', steps: [step({ id: 'ok', run: () => ({}) })] });
  expect(() => new FuseWorker(client, pkg, { concurrency: 0 })).toThrow(RangeError);
  expect(() => new FuseWorker(client, pkg, { lease: 10 })).toThrow(RangeError);
});
