import { FuseApiError } from '@open-source-cloud/fuse';
import { expect, test } from 'vitest';
import { client, unique, workflow } from './support.js';

test('creates a workflow, runs it and reads the output', async () => {
  const id = await workflow('fuse/pkg/logic/sum', ['values'], {}, 'work.sum');
  await expect(client.runWorkflow(id, { input: { values: [1, 2, 3] }, timeout: 20_000 })).resolves.toBe(6);
});

test('starts one run for one idempotency key', async () => {
  const id = await workflow('fuse/pkg/debug/nil', []);
  const idempotencyKey = unique('key');
  const first = await client.startWorkflow(id, { idempotencyKey });
  const second = await client.startWorkflow(id, { idempotencyKey });
  expect(first.deduplicated).toBe(false);
  expect(second).toEqual({ ...first, deduplicated: true });
});

test('says that a workflow does not exist', async () => {
  const error = await client.startWorkflow(unique('missing')).catch((reason: unknown) => reason);
  expect(error).toBeInstanceOf(FuseApiError);
  expect(error).toMatchObject({ status: 404 });
});
