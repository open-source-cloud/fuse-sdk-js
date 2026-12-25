import type { StepRequest } from './execute.js';
import { execute, failure, messageOf } from './execute.js';
import type { FusePackage } from './package.js';

export interface HandlerOptions {
  /**
   * The `PACKAGE_WORKERS_TOKEN` of the engine. `false` answers anyone who reaches the address, which is only safe in a network
   * where nobody else can.
   */
  token: string | false;
  /** The largest request to read, in bytes: 16 MiB when not set. */
  maxBodySize?: number;
}

/** Answers the engine when it calls the program. It takes and returns the web standard `Request` and `Response`. */
export type FetchHandler = (request: Request) => Promise<Response>;

/**
 * Makes the handler for functions with the `http` transport. Mount it so that `POST {endpoint}/execute` reaches it, where
 * `endpoint` is the address the package is registered with.
 */
export function createHandler(
  packages: FusePackage | readonly FusePackage[],
  options: HandlerOptions,
): FetchHandler {
  if (options.token === '' || options.token === undefined) {
    throw new TypeError(
      'fuse: createHandler needs the token that the engine sends, or token: false to answer anyone',
    );
  }
  const { token, maxBodySize = 16 * 1024 * 1024 } = options;
  const byId = new Map([packages].flat().map((pkg) => [pkg.id, pkg]));

  return async (request) => {
    if (!new URL(request.url).pathname.endsWith('/execute')) return problem(404, 'not found');
    if (request.method !== 'POST') return problem(405, 'use POST');
    if (token !== false && !(await sameText(request.headers.get('authorization') ?? '', `Bearer ${token}`)))
      return problem(401, 'wrong or missing token');
    let body: StepRequest;
    try {
      const text = await readText(request, maxBodySize);
      if (text === undefined) return problem(413, `the request is larger than ${maxBodySize} bytes`);
      body = JSON.parse(text);
    } catch {
      return problem(400, 'the request is not JSON');
    }
    const pkg = byId.get(body?.packageId);
    if (pkg === undefined) return problem(404, 'this program does not have the package');
    const output = await execute(pkg, body, request.signal);
    try {
      return json(200, output);
    } catch (error) {
      return json(200, failure(`the result of the step is not JSON: ${messageOf(error)}`));
    }
  };
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function problem(status: number, message: string): Response {
  return json(status, { message });
}

/** Compares hashes, so that the time it takes says nothing about the token. */
async function sameText(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all(
    [a, b].map(
      async (text) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))),
    ),
  );
  let difference = 0;
  for (let i = 0; i < x!.length; i++) difference |= x![i]! ^ y![i]!;
  return difference === 0;
}

/** Reads the body, or returns `undefined` when it is too large. */
async function readText(request: Request, limit: number): Promise<string | undefined> {
  if (request.body === null) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  for (let size = 0; ;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return undefined;
    }
    text += decoder.decode(value, { stream: true });
  }
}
