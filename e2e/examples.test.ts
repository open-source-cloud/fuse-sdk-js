import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { WorkflowFailedError } from '@open-source-cloud/fuse';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { client, url, workflow } from './support.js';

const root = fileURLToPath(new URL('../examples/', import.meta.url));

function example(folder: string, command: string[], port: number, ready: string) {
  let child: ChildProcess;
  let output = '';
  beforeAll(async () => {
    child = spawn(command[0]!, command.slice(1), {
      cwd: root + folder,
      env: { ...process.env, FUSE_URL: url, PORT: String(port) },
    });
    await new Promise<void>((resolve, reject) => {
      const read = (part: Buffer) => {
        output += part;
        if (output.includes(ready)) resolve();
      };
      child.stdout!.on('data', read);
      child.stderr!.on('data', read);
      child.once('error', reject);
      child.once('exit', () => reject(new Error(output)));
    });
  });
  afterAll(async () => {
    if (child.exitCode !== null) return;
    const ended = once(child, 'exit');
    child.kill('SIGTERM');
    await ended;
  });
}

describe('the Node worker', () => {
  example('node-worker', ['node', 'worker.mjs'], 0, 'waiting for steps');
  test('does a step, and fails one', async () => {
    const id = await workflow('example/erp/find-order', ['orderId']);
    await expect(client.runWorkflow(id, { input: { orderId: '1001' }, timeout: 30_000 })).resolves.toEqual({
      customer: 'Ana',
      total: 120.5,
    });
    const failed = await client
      .runWorkflow(id, { input: { orderId: '9' }, timeout: 30_000 })
      .catch((error: unknown) => error);
    expect(failed).toBeInstanceOf(WorkflowFailedError);
    expect((failed as Error).message).toContain('there is no order 9');
  });
});

describe('the same worker with Bun', () => {
  example('node-worker', ['bun', 'worker.mjs'], 0, 'waiting for steps');
  test('does a step', async () => {
    const id = await workflow('example/erp/find-order', ['orderId']);
    await expect(client.runWorkflow(id, { input: { orderId: '1002' }, timeout: 30_000 })).resolves.toEqual({
      customer: 'Bruno',
      total: 89.9,
    });
  });
});

describe('Express', () => {
  example('express', ['node', 'server.mjs'], 4101, 'ready');
  test('answers the engine', async () => {
    const id = await workflow('example/express/hello', ['name']);
    await expect(client.runWorkflow(id, { input: { name: 'Ana' }, timeout: 30_000 })).resolves.toEqual({
      greeting: 'hello Ana',
    });
  });
});

describe('Hono with Bun', () => {
  example('hono-bun', ['bun', 'server.ts'], 4102, 'ready');
  test('answers the engine', async () => {
    const id = await workflow('example/hono/hello', ['name']);
    await expect(client.runWorkflow(id, { input: { name: 'Bia' }, timeout: 30_000 })).resolves.toEqual({
      greeting: 'hello Bia',
    });
  });
});

describe('NestJS', () => {
  example('nestjs', ['node', 'dist/main.js'], 4103, 'application successfully started');
  test('does a step of a provider', async () => {
    const id = await workflow('example/billing/charge-customer', ['customer', 'cents']);
    await expect(
      client.runWorkflow(id, { input: { customer: 'Ana', cents: 500 }, timeout: 30_000 }),
    ).resolves.toEqual({ receipt: 'Ana-500' });
  });

  test('gives a DTO to the method, and fails the step with its messages', async () => {
    const id = await workflow('example/billing/refund-customer', ['customer', 'lines', 'reason']);
    const refund = (cents: number) =>
      client.runWorkflow(id, {
        input: {
          customer: 'Ana',
          lines: [
            { sku: 'A', cents: 300 },
            { sku: 'B', cents },
          ],
        },
        timeout: 30_000,
      });
    await expect(refund(200)).resolves.toEqual({ receipt: 'Ana--500' });
    await expect(refund(-1)).rejects.toThrow('invalid input: lines.1.cents: must be a positive number');
  });

  test('runs a workflow that the builder wrote', async () => {
    const input = { customer: 'Bia', lines: [{ sku: 'A', cents: 100 }] };
    await vi.waitFor(async () => {
      const receipt = await client.runWorkflow('example-refund', { input, timeout: 30_000 });
      expect(receipt).toBe('Bia--100');
    });
  });
});
