import { Backoff } from './encoding.js';
import type { FieldProblem } from './errors.js';
import { FuseApiError, FuseConnectionError, isTemporary, WorkflowFailedError } from './errors.js';
import { messageOf } from './execute.js';
import type { FusePackage, Transport } from './package.js';

export interface FuseClientOptions {
  /** The address of the engine, such as `https://fuse.example.com`. */
  url: string;
  /** Needed when the engine has `API_AUTH_ENABLED=true`. */
  apiKey?: string | undefined;
  headers?: Record<string, string>;
  /** How long one request may take, in milliseconds: 30 seconds when not set. */
  timeout?: number;
  /** Replaces the `fetch` of the runtime. */
  fetch?: typeof fetch;
}

export interface RequestOptions {
  query?: Record<string, string | undefined>;
  body?: unknown;
  signal?: AbortSignal | undefined;
  timeout?: number;
}

/** A workflow in the format of the engine: https://docs.uranus.com.br/fuse/ */
export interface WorkflowSchema {
  id: string;
  name: string;
  nodes: readonly WorkflowNode[];
  edges: readonly Record<string, unknown>[];
  [option: string]: unknown;
}

export interface WorkflowNode {
  id: string;
  /** The package and the step, such as `acme/erp/find-order`. */
  function: string;
  [option: string]: unknown;
}

export interface StartOptions {
  input?: Record<string, unknown>;
  /** Starting twice with the same key starts one run. Without it the client makes one, so that its own retries are safe. */
  idempotencyKey?: string;
  /** Which secrets the run sees. The default of the engine when not set. */
  environment?: string;
  signal?: AbortSignal;
}

export interface WaitOptions {
  /** How long to wait for the end, in milliseconds. No limit when not set. The run goes on after it. */
  timeout?: number;
  signal?: AbortSignal;
}

export interface StartedWorkflow {
  workflowId: string;
  schemaId: string;
  /** `true` when an earlier request with the same key started the run. */
  deduplicated: boolean;
}

export type WorkflowState = 'untriggered' | 'running' | 'sleeping' | 'finished' | 'error' | 'cancelled';

export interface WorkflowResult<T = unknown> {
  workflowId: string;
  schemaId: string;
  status: WorkflowState;
  output?: T;
  error?: string;
}

const startAttempts = 3;
const longPoll = 10_000;
const notFoundGrace = 10_000;

/** Calls the HTTP API of a Fuse engine. */
export class FuseClient {
  readonly timeout: number;
  readonly #url: string;
  readonly #headers: Record<string, string>;
  readonly #fetch: typeof fetch;

  constructor(options: FuseClientOptions) {
    if (!/^https?:\/\//.test(options.url ?? ''))
      throw new TypeError('fuse: url must start with http:// or https://');
    this.#url = options.url.replace(/\/+$/, '');
    this.#headers = { accept: 'application/json', ...options.headers };
    if (options.apiKey) this.#headers['authorization'] = `Bearer ${options.apiKey}`;
    this.timeout = options.timeout ?? 30_000;
    // Some runtimes refuse a fetch that is called as a method of another object.
    this.#fetch = options.fetch ?? ((input, init) => fetch(input, init));
  }

  /** Creates a workflow, or replaces the one with the same id. Needs a key with the `write` scope. */
  async saveWorkflow(schema: WorkflowSchema): Promise<void> {
    await this.request('PUT', `/v1/schemas/${encodeURIComponent(schema.id)}`, { body: schema });
  }

  /** Starts a run of a workflow and returns at once. */
  async startWorkflow(schemaId: string, options: StartOptions = {}): Promise<StartedWorkflow> {
    const body = {
      schemaID: schemaId,
      input: options.input,
      environment: options.environment,
      idempotencyKey: options.idempotencyKey ?? crypto.randomUUID(),
    };
    const backoff = new Backoff();
    for (let attempt = 1; ; attempt++) {
      try {
        const started = await this.request<StartedWorkflow>('POST', '/v1/workflows/trigger', {
          body,
          signal: options.signal,
        });
        return {
          workflowId: started.workflowId,
          schemaId: started.schemaId,
          deduplicated: started.deduplicated ?? false,
        };
      } catch (error) {
        if (attempt === startAttempts || !isTemporary(error)) throw error;
      }
      await this.#pause(backoff, options.signal);
    }
  }

  /** Starts a run, waits for its end and returns its output. Throws `WorkflowFailedError` when it does not finish well. */
  async runWorkflow<T = unknown>(schemaId: string, options: StartOptions & WaitOptions = {}): Promise<T> {
    const { workflowId } = await this.startWorkflow(schemaId, options);
    return this.waitForWorkflow<T>(workflowId, options);
  }

  /** Waits for the end of a run and returns its output. Throws `WorkflowFailedError` when it does not finish well. */
  async waitForWorkflow<T = unknown>(workflowId: string, options: WaitOptions = {}): Promise<T> {
    const started = Date.now();
    const until = started + (options.timeout ?? Infinity);
    const backoff = new Backoff();
    let seen = false;
    for (let asked = started; asked < until; asked = Date.now()) {
      try {
        const result = await this.getWorkflowResult<T>(workflowId, {
          wait: Math.min(longPoll, until - asked),
          signal: options.signal,
        });
        seen = true;
        if (result.status === 'finished') return result.output as T;
        throwIfFailed(workflowId, result);
        // An engine with a short SYNC_MAX_WAIT answers sooner than asked.
        if (Date.now() - asked < 1000) await this.#pause(backoff, options.signal);
        else backoff.reset();
      } catch (error) {
        // A run that just started may not be visible on every replica yet.
        const early = !seen && isNotFound(error) && Date.now() - started < notFoundGrace;
        if (!early && !isTemporary(error)) throw error;
        await this.#pause(backoff, options.signal);
      }
    }
    throw new FuseConnectionError(`the workflow ${workflowId} did not end in ${options.timeout} ms`);
  }

  async #pause(backoff: Backoff, signal: AbortSignal | undefined): Promise<void> {
    await backoff.pause(signal ?? never);
    signal?.throwIfAborted();
  }

  /** Reads the state of a run, and its output when it ended. With `wait`, in milliseconds, the engine holds the answer until then. */
  getWorkflowResult<T = unknown>(
    workflowId: string,
    options: { wait?: number; signal?: AbortSignal | undefined } = {},
  ): Promise<WorkflowResult<T>> {
    const wait = Math.ceil(options.wait ?? 0);
    return this.request('GET', `/v1/workflows/${encodeURIComponent(workflowId)}/result`, {
      query: { wait: wait > 0 ? `${wait}ms` : undefined },
      signal: options.signal,
      timeout: this.timeout + wait,
    });
  }

  /** Stops a run. Steps that have an undo are undone first, unless `skipUndo` is set. */
  async cancelWorkflow(
    workflowId: string,
    options: { reason?: string; skipUndo?: boolean } = {},
  ): Promise<void> {
    await this.request('POST', `/v1/workflows/${encodeURIComponent(workflowId)}/cancel`, {
      body: { reason: options.reason ?? '', skipUndo: options.skipUndo },
    });
  }

  /** Answers a workflow that waits for something from outside. */
  async resolveAwakeable(awakeableId: string, data: Record<string, unknown> = {}): Promise<void> {
    await this.request('POST', `/v1/awakeables/${encodeURIComponent(awakeableId)}/resolve`, {
      body: { data },
    });
  }

  /** Creates or replaces a package in the engine, so that workflows can use its steps. Needs a key with the `write` scope. */
  async registerPackage(pkg: FusePackage, how: Transport = { transport: 'pull' }): Promise<void> {
    await this.request('PUT', `/v1/packages/${encodeURIComponent(pkg.id)}`, { body: pkg.describe(how) });
  }

  /** Sends any request to the API, for what the client has no method for. */
  async request<T = unknown>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
    const url = new URL(this.#url + path);
    for (const [name, value] of Object.entries(options.query ?? {}))
      if (value !== undefined) url.searchParams.set(name, value);
    const init: RequestInit = { method, headers: this.#headers };
    if (options.body !== undefined) {
      init.headers = { ...this.#headers, 'content-type': 'application/json' };
      init.body = JSON.stringify(options.body);
    }
    const { status, text } = await this.#send(url, init, options);
    if (status < 200 || status > 299) throw apiError(status, text);
    if (text === '') return undefined as T;
    try {
      return JSON.parse(text) as T;
    } catch (error) {
      throw new FuseConnectionError(
        `${method} ${path}: the answer is not JSON. Is this the address of a Fuse engine?`,
        { cause: error },
      );
    }
  }

  async #send(
    url: URL,
    init: RequestInit,
    options: RequestOptions,
  ): Promise<{ status: number; text: string }> {
    const timeout = AbortSignal.timeout(options.timeout ?? this.timeout);
    const signal = options.signal === undefined ? timeout : AbortSignal.any([options.signal, timeout]);
    try {
      const response = await this.#fetch(url, { ...init, signal });
      return { status: response.status, text: await response.text() };
    } catch (error) {
      options.signal?.throwIfAborted();
      const reason = timeout.aborted ? 'no answer in time' : messageOf(causeOf(error));
      throw new FuseConnectionError(`${init.method} ${url.pathname}: ${reason}`, { cause: error });
    }
  }
}

const never = new AbortController().signal;

function throwIfFailed(workflowId: string, { status, error }: WorkflowResult): void {
  if (status === 'error') throw new WorkflowFailedError(workflowId, status, error || 'the workflow failed');
  if (status === 'cancelled') throw new WorkflowFailedError(workflowId, status, 'the workflow was cancelled');
}

function isNotFound(error: unknown): boolean {
  return error instanceof FuseApiError && error.status === 404;
}

/** `fetch` says only "fetch failed" and keeps the reason in the cause. */
function causeOf(error: unknown): unknown {
  return error instanceof Error ? (error.cause ?? error) : error;
}

function apiError(status: number, text: string): FuseApiError {
  let body: { code?: string; message?: string; fields?: string[]; problems?: FieldProblem[] } = {};
  try {
    body = JSON.parse(text) ?? {};
  } catch {
    // A proxy in front of the engine may answer with HTML or plain text.
  }
  return new FuseApiError(
    status,
    body.code ?? '',
    body.message ?? (text.trim().slice(0, 500) || `HTTP ${status}`),
    body.fields ?? [],
    body.problems ?? [],
  );
}
