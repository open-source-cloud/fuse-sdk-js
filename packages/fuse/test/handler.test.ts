import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { Hono } from 'hono';
import { afterEach, describe, expect, test } from 'vitest';
import { createHandler, definePackage, step } from '../src/index.js';
import { toNodeHandler } from '../src/node.js';

const pkg = definePackage({
  id: 'acme/greeter',
  steps: [
    step({
      id: 'hello',
      input: { name: 'string' },
      output: { greeting: 'string' },
      run: ({ name }) => ({ greeting: `Olá ${name}` }),
    }),
    step({ id: 'big', run: () => ({ n: 1n }) }),
  ],
});
const handler = createHandler(pkg, { token: 'secret', maxBodySize: 1000 });
const call = (body: unknown, token = 'secret') => ({
  method: 'POST',
  headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});
const hello = {
  packageId: 'acme/greeter',
  functionId: 'hello',
  workflowId: 'w',
  execId: 'e',
  input: { name: 'Zoë' },
};
const answer = { status: 'success', data: { greeting: 'Olá Zoë' } };

let close: (() => void) | undefined;
afterEach(() => close?.());
async function listen(app: Parameters<typeof createServer>[1]) {
  const server = createServer(app!).listen(0, '127.0.0.1');
  close = () => server.close();
  await once(server, 'listening');
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

const send = async (body: unknown, token?: string, path = '/any/execute') => {
  const response = await handler(new Request(`http://x${path}`, call(body, token)));
  return [response.status, await response.json()] as const;
};

describe('the fetch handler', () => {
  test('does a step', async () => expect(await send(hello)).toEqual([200, answer]));
  test('fails the step with a 200', async () => {
    expect(await send({ ...hello, input: {} })).toEqual([
      200,
      { status: 'error', data: { error: 'invalid input: name: is required' } },
    ]);
    expect(await send({ ...hello, functionId: 'big' })).toMatchObject([200, { status: 'error' }]);
  });
  test('refuses what does not come from the engine', async () => {
    expect((await send(hello, 'wrong'))[0]).toBe(401);
    expect((await send({ ...hello, packageId: 'x' }))[0]).toBe(404);
    expect((await send(hello, 'secret', '/other'))[0]).toBe(404);
    expect((await send('{'))[0]).toBe(400);
    expect((await send('null'))[0]).toBe(404);
    expect((await send({ ...hello, input: { name: 'x'.repeat(2000) } }))[0]).toBe(413);
    expect((await handler(new Request('http://x/execute'))).status).toBe(405);
  });
  test('needs a token, or a clear no', () => {
    expect(() => createHandler(pkg, { token: '' })).toThrow('token');
    expect(() => createHandler(pkg, { token: process.env['NOT_SET'] as string })).toThrow('token');
  });
});

test('works in Hono', async () => {
  const app = new Hono().post('/fuse/execute', (c) => handler(c.req.raw));
  expect(await (await app.request('/fuse/execute', call(hello))).json()).toEqual(answer);
});

test('works in Express, before and after a JSON parser', async () => {
  const app = express();
  app.use('/raw', toNodeHandler(handler));
  app.use(express.json());
  app.use('/parsed', toNodeHandler(handler));
  const url = await listen(app);
  for (const path of ['raw', 'parsed']) {
    expect(await (await fetch(`${url}/${path}/execute`, call(hello))).json()).toEqual(answer);
    expect((await fetch(`${url}/${path}/execute`, call(hello, 'wrong'))).status).toBe(401);
  }
});

test('ends the signal of the step when the engine hangs up', async () => {
  let ended!: () => void;
  const gone = new Promise<void>((resolve) => (ended = resolve));
  let begun!: () => void;
  const running = new Promise<void>((resolve) => (begun = resolve));
  const slow = definePackage({
    id: 'p',
    steps: [
      step({
        id: 's',
        run: (_, { signal }) =>
          new Promise<void>((resolve) => {
            signal.addEventListener('abort', () => {
              ended();
              resolve();
            });
            begun();
          }),
      }),
    ],
  });
  const url = await listen(toNodeHandler(createHandler(slow, { token: false })));
  const mine = new AbortController();
  const request = fetch(`${url}/execute`, {
    ...call({ ...hello, packageId: 'p', functionId: 's' }),
    signal: mine.signal,
  }).catch(() => undefined);
  await running;
  mine.abort();
  await Promise.all([gone, request]);
});
