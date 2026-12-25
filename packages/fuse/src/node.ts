import type { IncomingMessage, ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import type { FetchHandler } from './handler.js';

/**
 * Turns a handler into one for `node:http` and for frameworks on top of it, such as Express:
 * `app.use('/fuse', toNodeHandler(createHandler(erp, { token })))`.
 */
export function toNodeHandler(
  handler: FetchHandler,
): (request: IncomingMessage & { body?: unknown }, response: ServerResponse) => Promise<void> {
  return async (request, response) => {
    const gone = new AbortController();
    response.once('close', () => {
      if (!response.writableFinished) gone.abort(new Error('the engine closed the connection'));
    });
    try {
      const answer = await handler(toRequest(request, gone.signal));
      response.writeHead(answer.status, Object.fromEntries(answer.headers));
      response.end(await answer.text());
    } catch {
      if (!response.headersSent) response.writeHead(500);
      response.end();
    }
  };
}

function toRequest(request: IncomingMessage & { body?: unknown }, signal: AbortSignal): Request {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers))
    if (typeof value === 'string') headers.set(name, value);
  const init: RequestInit & { duplex?: 'half' } = { method: request.method ?? 'GET', headers, signal };
  if (init.method !== 'GET' && init.method !== 'HEAD') {
    // A parser such as express.json() may have read the request before.
    if (request.readableEnded)
      init.body = typeof request.body === 'string' ? request.body : JSON.stringify(request.body ?? null);
    else {
      init.body = Readable.toWeb(request) as unknown as ReadableStream;
      init.duplex = 'half';
    }
  }
  return new Request(new URL(request.url ?? '/', 'http://fuse.invalid'), init);
}
