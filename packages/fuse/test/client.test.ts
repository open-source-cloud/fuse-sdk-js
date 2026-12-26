import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { FuseApiError, FuseClient, FuseConnectionError, WorkflowFailedError } from '../src/index.js';
import { parseDuration } from '../src/encoding.js';
import { fakeEngine } from './fake-engine.js';

let engine: Awaited<ReturnType<typeof fakeEngine>>;
let client: FuseClient;
beforeEach(async () => {
  // The shortest pauses between attempts, and always the same.
  vi.spyOn(Math, 'random').mockReturnValue(0);
  engine = await fakeEngine();
  client = new FuseClient({ url: `${engine.url}/` });
});
afterEach(() => {
  vi.restoreAllMocks();
  return engine.close();
});

const started = { body: { workflowId: 'w1', schemaId: 'orders', code: 'OK' } };

test('repeats a start with the same key, so that the workflow starts once', async () => {
  engine.next('trigger', 'drop', { status: 503 }, started);
  await expect(client.startWorkflow('orders', { input: { a: 1 } })).resolves.toEqual({
    workflowId: 'w1',
    schemaId: 'orders',
    deduplicated: false,
  });
  const keys = engine.called('trigger').map((call) => call.body.idempotencyKey);
  expect(keys).toHaveLength(3);
  expect(new Set(keys).size).toBe(1);
  expect(keys[0]).toMatch(/^[0-9a-f-]{36}$/);
});

test('does not repeat a start that the engine refuses', async () => {
  engine.next('trigger', {
    status: 400,
    body: { code: 'INVALID_INPUT', message: 'no', problems: [{ field: 'a', message: 'must be a string' }] },
  });
  const error = await client.startWorkflow('orders').catch((e: unknown) => e);
  expect(error).toBeInstanceOf(FuseApiError);
  expect(error).toMatchObject({ status: 400, code: 'INVALID_INPUT', problems: [{ field: 'a' }] });
  expect(engine.calls).toHaveLength(1);
});

test('waits for the output of a run', async () => {
  engine.next('trigger', started);
  engine.next(
    'result',
    { status: 404 },
    { status: 202, body: { status: 'running' } },
    { status: 502 },
    { body: { status: 'finished', output: { total: 3 } } },
  );
  await expect(client.runWorkflow('orders')).resolves.toEqual({ total: 3 });
});

test('throws when the run fails, and when it takes too long', async () => {
  engine.next('result', { body: { status: 'error', error: 'no stock' } });
  await expect(client.waitForWorkflow('w1')).rejects.toThrow(
    new WorkflowFailedError('w1', 'error', 'no stock'),
  );
  engine.next('result', ...Array.from({ length: 500 }, () => ({ status: 202, body: { status: 'running' } })));
  await expect(client.waitForWorkflow('w1', { timeout: 50 })).rejects.toThrow('did not end in 50 ms');
});

test('stops waiting when the signal of the caller ends', async () => {
  await expect(
    client.waitForWorkflow('w1', { signal: AbortSignal.abort(new Error('mine')) }),
  ).rejects.toThrow('mine');
});

test('says what is wrong with the address', async () => {
  expect(() => new FuseClient({ url: 'fuse.example.com' })).toThrow('http://');
  await expect(new FuseClient({ url: 'http://127.0.0.1:1' }).getWorkflowResult('w1')).rejects.toThrow(
    FuseConnectionError,
  );
});

test('reads the durations of the engine', () => {
  expect(['1m0s', '1h2m3.5s', '500ms', '0s'].map(parseDuration)).toEqual([60_000, 3_723_500, 500, 0]);
  expect(parseDuration('soon')).toBeUndefined();
});
