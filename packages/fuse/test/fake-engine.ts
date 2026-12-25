import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { setTimeout as wait } from 'node:timers/promises';

export interface Call {
  method: string;
  path: string;
  // oxlint-disable-next-line typescript/no-explicit-any -- each test reads another shape
  body: any;
  headers: Record<string, unknown>;
}
type Answer = { status?: number; body?: unknown } | 'drop';

/** Speaks the workers protocol of the engine over HTTP, and lets a test decide what goes wrong. */
export async function fakeEngine() {
  const calls: Call[] = [];
  const queue: Record<string, unknown>[] = [];
  const answers = new Map<string, Answer[]>();
  let nextTask = 1;

  const server = createServer(async (request, response) => {
    let text = '';
    for await (const part of request) text += part;
    const call = {
      method: request.method!,
      path: request.url!.split('?')[0]!,
      body: text === '' ? undefined : JSON.parse(text),
      headers: request.headers,
    };
    calls.push(call);
    const action = call.path.split('/').at(-1)!;
    const given = answers.get(action)?.shift();
    if (given === 'drop') return void request.socket.destroy();
    let body = given?.body ?? { message: 'OK' };
    if (action === 'take' && given === undefined) {
      const until = Date.now() + 300;
      while (queue.length === 0 && Date.now() < until && !request.socket.destroyed) await wait(5);
      if (request.socket.destroyed) return;
      body = { lease: '1.2s', tasks: queue.splice(0, call.body.max) };
    }
    response.writeHead(given?.status ?? 200, { 'content-type': 'application/json' });
    response.end(JSON.stringify(body));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    calls,
    called: (action: string) => calls.filter((call) => call.path.split('/').at(-1) === action),
    /** Answers the next calls of an action this way. */
    next: (action: string, ...given: Answer[]) =>
      void answers.set(action, [...(answers.get(action) ?? []), ...given]),
    add(functionId: string, input: Record<string, unknown> = {}, more: Record<string, unknown> = {}) {
      const taskId = String(nextTask++);
      const ids = {
        taskId,
        leaseToken: `lease-${taskId}`,
        packageId: 'acme/erp',
        functionId,
        workflowId: 'w1',
        execId: `exec-${taskId}`,
        stepKey: `key-${taskId}`,
      };
      queue.push({
        ...ids,
        environment: 'default',
        input,
        retry: 0,
        delivery: 1,
        acceptsFiles: true,
        ...more,
      });
      return taskId;
    },
    async close() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
