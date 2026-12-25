import type { FuseClient } from './client.js';
import { Backoff, parseDuration, sleep } from './encoding.js';
import { FuseApiError, isTemporary } from './errors.js';
import type { StepOutput, StepRequest } from './execute.js';
import { execute, failure, messageOf } from './execute.js';
import type { FusePackage } from './package.js';

/** Gets what goes wrong in a worker. It never gets inputs or outputs. */
export interface Logger {
  warn(message: string): void;
  error(message: string): void;
}

export interface WorkerOptions {
  /** How many steps to do at once: 1 when not set, 100 at most. */
  concurrency?: number;
  /**
   * How long the engine waits for a sign of life before it gives a step to another worker, in milliseconds: 1 minute when not
   * set, from 1 second to 1 hour. The worker sends one three times in this time, so a step may take much longer.
   */
  lease?: number;
  /** How long the steps in progress may go on after `stop`, in milliseconds: 30 seconds when not set. */
  shutdownTimeout?: number;
  /** Tells workers apart in the engine. */
  name?: string;
  /** `console` when not set. */
  logger?: Logger;
}

interface Task extends StepRequest {
  taskId: string;
  leaseToken: string;
}

const longestWait = 15_000;
const cleanupTime = 5000;

/** Why the signal of a step ended. */
const leaseLost = new Error('another worker has the step, or nobody waits for it any more');
const stopping = new Error('the worker is stopping');

/** Takes the steps of a package from the engine and does them. The program needs to reach the engine, never the other way around. */
export class FuseWorker {
  readonly #client: FuseClient;
  readonly #package: FusePackage;
  readonly #concurrency: number;
  readonly #lease: number;
  readonly #shutdownTimeout: number;
  readonly #name: string;
  readonly #logger: Logger;
  readonly #stop = new AbortController();
  readonly #running = new Set<Promise<void>>();
  #run: Promise<void> | undefined;

  constructor(client: FuseClient, pkg: FusePackage, options: WorkerOptions = {}) {
    this.#client = client;
    this.#package = pkg;
    this.#concurrency = inRange('concurrency', options.concurrency ?? 1, 1, 100);
    this.#lease = inRange('lease', options.lease ?? 60_000, 1000, 3_600_000);
    this.#shutdownTimeout = inRange('shutdownTimeout', options.shutdownTimeout ?? 30_000, 0, 2 ** 31 - 1);
    this.#name = options.name ?? '';
    this.#logger = options.logger ?? console;
  }

  /**
   * Takes steps until `stop` is called, and goes on when the engine cannot be reached. It rejects when the engine refuses the
   * worker, as with a wrong API key.
   */
  run(): Promise<void> {
    this.#run ??= this.#work();
    return this.#run;
  }

  /** Takes no more steps, waits for those in progress and gives back the ones that do not end in time. */
  async stop(): Promise<void> {
    this.#stop.abort(stopping);
    // Whoever called run gets its error.
    await this.#run?.catch(() => undefined);
  }

  async #work(): Promise<void> {
    // The steps outlive the taking of new ones by the shutdown timeout.
    const steps = new AbortController();
    try {
      await this.#takeUntilStopped(steps.signal);
    } finally {
      const timer = setTimeout(() => steps.abort(stopping), this.#shutdownTimeout);
      await Promise.all(this.#running);
      clearTimeout(timer);
    }
  }

  async #takeUntilStopped(steps: AbortSignal): Promise<void> {
    const stop = this.#stop.signal;
    const end = stopped(stop);
    const backoff = new Backoff();
    let connected = false;
    while (!stop.aborted) {
      const free = this.#concurrency - this.#running.size;
      if (free === 0) {
        await Promise.race([end, ...this.#running]);
        continue;
      }
      try {
        const taken = await this.#take(free);
        connected = true;
        backoff.reset();
        const lease = parseDuration(taken.lease) || this.#lease;
        for (const task of taken.tasks) this.#start(task, lease, steps);
      } catch (error) {
        if (stop.aborted) return;
        if (isRefusal(error, connected))
          throw new Error(`fuse: the engine refused the worker of ${this.#package.id}: ${explain(error)}`, {
            cause: error,
          });
        this.#logger.warn(
          `fuse: cannot take steps of ${this.#package.id}, trying again: ${messageOf(error)}`,
        );
        await backoff.pause(stop);
      }
    }
  }

  #take(max: number): Promise<{ lease: string; tasks: Task[] }> {
    return this.#client.request('POST', '/v1/worker/take', {
      signal: this.#stop.signal,
      timeout: this.#client.timeout + longestWait,
      body: {
        packageId: this.#package.id,
        functionIds: [...this.#package.steps.keys()],
        max,
        wait: `${longestWait}ms`,
        lease: `${this.#lease}ms`,
        worker: this.#name,
      },
    });
  }

  #start(task: Task, lease: number, steps: AbortSignal): void {
    const done = this.#do(task, lease, steps)
      .catch((error: unknown) => this.#logger.error(`${describe(task)}: ${messageOf(error)}`))
      .finally(() => this.#running.delete(done));
    this.#running.add(done);
  }

  async #do(task: Task, lease: number, steps: AbortSignal): Promise<void> {
    const own = new AbortController();
    const end = () => own.abort(steps.reason);
    if (steps.aborted) end();
    else steps.addEventListener('abort', end, { once: true });
    const finished = new AbortController();
    const beats = this.#keep(task, lease, own, finished.signal);
    let settled = false;
    try {
      const work = execute(this.#package, task, own.signal);
      const output = await Promise.race([work, stopped(own.signal)]);
      if (output !== undefined) settled = await this.#deliver(task, output, own.signal);
      // A step that goes on after it lost its lease still uses the program, so it keeps its place.
      if (!settled && own.signal.reason !== stopping) await Promise.race([work, stopped(steps)]);
    } finally {
      finished.abort();
      steps.removeEventListener('abort', end);
      await beats;
    }
    if (settled) return;
    if (own.signal.reason === stopping) {
      this.#logger.warn(`${describe(task)}: the worker stops before the step ended and gives it back`);
      await this.#giveBack(task);
    } else {
      this.#logger.warn(`${describe(task)}: the result was not used: ${leaseLost.message}`);
    }
  }

  /** Renews the lease until the step ends, and ends the step when it is lost. */
  async #keep(task: Task, lease: number, own: AbortController, finished: AbortSignal): Promise<void> {
    for (;;) {
      await sleep(lease / 3, finished);
      if (finished.aborted || own.signal.aborted) return;
      try {
        await this.#client.request('POST', `/v1/worker/tasks/${task.taskId}/heartbeat`, {
          body: { leaseToken: task.leaseToken, lease: `${lease}ms` },
          signal: finished,
          timeout: Math.max(lease / 3, 1000),
        });
      } catch (error) {
        if (finished.aborted) return;
        if (isLost(error)) return own.abort(leaseLost);
        this.#logger.warn(`${describe(task)}: cannot renew the lease: ${messageOf(error)}`);
      }
    }
  }

  /**
   * Sends the result, again and again while the engine cannot be reached. The same result counts once.
   * Returns `false` when the signal ended first.
   */
  async #deliver(task: Task, output: StepOutput, signal: AbortSignal): Promise<boolean> {
    const backoff = new Backoff();
    let result = output;
    while (!signal.aborted) {
      try {
        await this.#client.request('POST', `/v1/worker/tasks/${task.taskId}/result`, {
          body: { ...result, leaseToken: task.leaseToken },
          signal,
        });
        return true;
      } catch (error) {
        if (signal.aborted) return false;
        if (isLost(error)) {
          this.#logger.warn(`${describe(task)}: the result was not used: ${leaseLost.message}`);
          return true;
        }
        if (isTemporary(error)) {
          await backoff.pause(signal);
        } else if (result === output) {
          // The engine does not take this result, or it is not JSON. The step fails and says why.
          this.#logger.error(`${describe(task)}: the result cannot be sent: ${messageOf(error)}`);
          result = failure(`the result of the worker cannot be sent: ${messageOf(error)}`);
        } else {
          throw error;
        }
      }
    }
    return false;
  }

  async #giveBack(task: Task): Promise<void> {
    try {
      await this.#client.request('POST', `/v1/worker/tasks/${task.taskId}/release`, {
        body: { leaseToken: task.leaseToken },
        timeout: cleanupTime,
      });
    } catch (error) {
      if (!isLost(error))
        this.#logger.warn(
          `${describe(task)}: cannot give the step back, another worker gets it when the lease ends: ${messageOf(error)}`,
        );
    }
  }
}

function inRange(name: string, value: number, min: number, max: number): number {
  if (!Number.isInteger(value) || value < min || value > max)
    throw new RangeError(`fuse: ${name} must be a whole number from ${min} to ${max}`);
  return value;
}

function stopped(signal: AbortSignal): Promise<undefined> {
  return new Promise((resolve) => {
    if (signal.aborted) resolve(undefined);
    else signal.addEventListener('abort', () => resolve(undefined), { once: true });
  });
}

function isLost(error: unknown): boolean {
  return error instanceof FuseApiError && (error.status === 409 || error.status === 404);
}

/** A 404 before the first answer means an engine without workers. Later it can be a proxy during a deploy. */
function isRefusal(error: unknown, connected: boolean): boolean {
  return (
    error instanceof FuseApiError &&
    ([400, 401, 403].includes(error.status) || (error.status === 404 && !connected))
  );
}

function explain(error: unknown): string {
  if (error instanceof FuseApiError && error.status === 404)
    return 'it has no workers API. Fuse v0.37.0 or later is needed, or the url is wrong';
  return messageOf(error);
}

/** Names a step in the log without its input, which may have secrets. */
function describe(task: Task): string {
  return `fuse: step ${task.packageId}/${task.functionId} of workflow ${task.workflowId}`;
}
