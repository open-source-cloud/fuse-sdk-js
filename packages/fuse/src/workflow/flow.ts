import type { InputMapping, RetryPolicy, WorkflowEdge, WorkflowNode } from './schema.js';
import { Reference, referencesOf } from './values.js';
import type { References, Value, ValuesFor } from './values.js';

/** The functions that a workflow can use, by name, with what they take and give. */
export type Functions = Record<keyof never, { input: unknown; output: unknown }>;

export interface RunOptions {
  /** How many more times to try after an error, with a growing pause, or a policy of your own. */
  retry?: number | RetryPolicy;
  /** The limit of one try, such as `30s`. */
  timeout?: string;
  /** What to do when the step fails, after its retries. The workflow then goes on, unless this ends with `flow.end()`. */
  onError?: () => void;
}

export interface UndoOptions extends Omit<RunOptions, 'onError'> {
  /** Also when the step failed, or when nobody knows how it ended. */
  evenIfFailed?: boolean;
}

/** Without what is optional, an argument can be left out. */
type InputAnd<I, O> =
  Record<never, never> extends ValuesFor<I>
    ? [input?: ValuesFor<I>, options?: O]
    : [input: ValuesFor<I>, options?: O];

/** What a loop gives for each item. */
interface LoopItem<T> {
  item: T;
  /** The items of this turn, when `batchSize` is more than 1. */
  batch: T[];
  /** Starts at 0. */
  index: number;
  total: number;
  isLast: boolean;
}

/** Writes the steps of a workflow, in the order in which they run. */
export interface Flow<F> {
  /**
   * Runs a step after the ones before it, and returns references to its output. The id names the step in the workflow, so keep
   * it when you change the code: the history and `fuse diff` go by it.
   */
  run<N extends keyof F & string>(
    id: string,
    name: N,
    ...args: InputAnd<Taken<F[N]>, RunOptions>
  ): References<Given<F[N]>>;
  /** The same, for a function that the types do not know, as one of a newer engine. Nothing checks its input. */
  runUntyped(
    id: string,
    name: string,
    input?: Record<string, unknown>,
    options?: RunOptions,
  ): References<Record<string, unknown>>;
  /** Says how to undo a step when the run fails or is cancelled after it. */
  undo<N extends keyof F & string>(id: string, name: N, ...args: InputAnd<Taken<F[N]>, UndoOptions>): void;
  /** Follows one of two paths. The expression reads the names in `values`: `flow.if('large', 'total > 1000', { total }, ...)`. */
  if(
    id: string,
    expression: string,
    values: Record<string, Value<unknown>>,
    paths: { then: () => void; else?: () => void },
  ): void;
  /** Runs paths at the same time. What comes next waits for all of them. */
  parallel(...paths: (() => void)[]): void;
  /** Does the steps of `each` for each item of a list. `results` has the output of the last step of each turn. */
  forEach<T>(
    id: string,
    items: readonly T[] | Reference<readonly T[]>,
    each: (item: References<LoopItem<T>>) => void,
    options?: { concurrency?: number; batchSize?: number },
  ): References<{ results: unknown[] }>;
  /** Ends this path. The other paths go on. */
  end(): void;
}

type Taken<F> = F extends { input: infer I } ? I : never;
type Given<F> = F extends { output: infer O } ? O : never;

export const START = 'start';

/** An edge that waits for the step it leads to. */
interface Open extends Pick<WorkflowEdge, 'from' | 'conditional' | 'onError'> {
  label?: string;
}

/** The nodes and edges of the workflow, as the calls of a flow make them. */
export class FlowGraph implements Flow<Functions> {
  readonly nodes: WorkflowNode[] = [{ id: START, function: 'fuse/pkg/debug/nil' }];
  readonly edges: WorkflowEdge[] = [];
  /** What the next step comes after. Empty when the path ended. */
  #open: Open[] = [{ from: START }];
  #loop: string | undefined;

  run(id: string, name: string, input: object = {}, options: RunOptions = {}): References<never> {
    this.#add({ id, function: name, ...limits(options) }, input);
    if (options.onError !== undefined) {
      const { onError } = options;
      const after = this.#open;
      const failed = this.#path([{ from: id, onError: true, label: 'error' }], onError);
      this.#open = [...after, ...failed];
    }
    return referencesOf<never>(id);
  }

  runUntyped(id: string, name: string, input?: object, options?: RunOptions): References<never> {
    return this.run(id, name, input, options);
  }

  undo(id: string, name: string, input: object = {}, options: UndoOptions = {}): void {
    const node = this.nodes.find((other) => other.id === id);
    if (node === undefined) throw new TypeError(`fuse: there is no step ${id} to undo`);
    node.undo = {
      function: name,
      input: this.#mappings(id, input, new Set([id, ...this.#before([id])])),
      ...limits(options),
      ...(options.evenIfFailed ? { evenIfFailed: true } : {}),
    };
  }

  if(id: string, expression: string, values: object, paths: { then: () => void; else?: () => void }): void {
    if ('expression' in values) throw new TypeError(`fuse: ${id} cannot have a value named expression`);
    this.#add({ id, function: 'fuse/pkg/logic/if' }, { expression, ...values });
    const [then, otherwise] = [true, false].map((value): Open => ({
      from: id,
      conditional: { name: value ? 'then' : 'else', value },
      label: value ? 'then' : 'else',
    })) as [Open, Open];
    this.#open = [
      ...this.#path([then], paths.then),
      ...(paths.else === undefined ? [otherwise] : this.#path([otherwise], paths.else)),
    ];
  }

  parallel(...paths: (() => void)[]): void {
    if (this.#loop !== undefined)
      throw new TypeError(`fuse: the engine does not run parallel paths inside the loop ${this.#loop}`);
    const before = this.#open;
    if (before.some(({ onError }) => onError))
      throw new TypeError('fuse: onError must begin with a step, and not with parallel paths');
    const after = paths.map((path) => this.#path(before, path));
    // A path without steps has nothing to wait for.
    const ends = after.filter((open) => open !== before).flat();
    this.#open = after.every((open) => open === before) ? before : ends;
  }

  forEach(
    id: string,
    items: unknown,
    each: (item: never) => void,
    options: { concurrency?: number; batchSize?: number } = {},
  ): References<never> {
    if (this.#loop !== undefined) throw new TypeError(`fuse: ${id} cannot be inside the loop ${this.#loop}`);
    this.#add({ id, function: 'system/foreach' }, { items, ...options });
    const edge = (name: string): Open => ({ from: id, conditional: { name, value: name }, label: name });
    const steps = this.nodes.length;
    this.#loop = id;
    this.#path([edge('each')], () => each(referencesOf(id) as never));
    this.#loop = undefined;
    if (this.nodes.length === steps) throw new TypeError(`fuse: the loop ${id} has no steps`);
    this.#open = [edge('done')];
    return referencesOf<never>(id);
  }

  end(): void {
    this.#open = [];
  }

  /** Writes a path from some edges, and returns the edges that it leaves open. */
  #path(from: Open[], write: () => void): Open[] {
    this.#open = from;
    write();
    return this.#open;
  }

  #add(node: WorkflowNode, input: object): void {
    const { id } = node;
    if (!/^[\w-]+$/.test(id))
      throw new TypeError(`fuse: the id "${id}" can only have letters, digits, _ and -`);
    if (this.nodes.some((other) => other.id === id))
      throw new TypeError(`fuse: the workflow has two steps with the id ${id}`);
    if (this.#open.length === 0) throw new TypeError(`fuse: nothing leads to ${id}, because the path ended`);
    const mappings = this.#mappings(id, input, this.#before(this.#open.map(({ from }) => from)));
    // Each edge has the whole input, because any of them can be the one that the run follows.
    if (this.#open.length > 1) node.merge = { strategy: 'first' };
    for (const { label, ...edge } of this.#open) {
      this.edges.push({
        id: `${edge.from}${label === undefined ? '' : `.${label}`}->${id}`,
        ...edge,
        to: id,
        ...(mappings.length > 0 ? { input: mappings } : {}),
      });
    }
    this.nodes.push(node);
    this.#open = [{ from: id }];
  }

  /** The steps that come before others, and the others too. */
  #before(ids: string[]): Set<string> {
    const found = new Set(ids);
    for (const id of found) for (const edge of this.edges) if (edge.to === id) found.add(edge.from);
    return found;
  }

  #mappings(id: string, input: object, before: Set<string>): InputMapping[] {
    const mapping = (mapTo: string, { source, variable }: Reference): InputMapping => {
      const [from = ''] = variable.split('.');
      if (source === 'flow' && !before.has(from))
        throw new TypeError(`fuse: ${id} reads ${variable}, but ${from} does not run before it`);
      return { source, variable, mapTo };
    };
    return Object.entries(input).flatMap(([mapTo, value]: [string, unknown]) => {
      if (value === undefined) return [];
      if (value instanceof Reference) return [mapping(mapTo, value)];
      if (isListOfReferences(value)) return value.map((item) => mapping(mapTo, item));
      return [{ source: 'schema', value: literal(value, `${mapTo} of ${id}`), mapTo }];
    });
  }
}

function isListOfReferences(value: unknown): value is Reference[] {
  return Array.isArray(value) && value.length > 0 && value.every((item) => item instanceof Reference);
}

/** The engine reads a value inside another one as it is, so a reference there would never get its value. */
function literal(value: unknown, where: string): unknown {
  if (value instanceof Reference)
    throw new TypeError(
      `fuse: ${where} has ${value.variable} inside a value, and the engine only takes it as the whole value`,
    );
  if (typeof value === 'object' && value !== null && !(value instanceof Date))
    for (const child of Object.values(value)) literal(child, where);
  return value;
}

function limits({ retry, timeout }: RunOptions): Pick<WorkflowNode, 'retry' | 'timeout'> {
  const policy: RetryPolicy | undefined =
    typeof retry === 'number'
      ? {
          maxAttempts: retry,
          backoff: { type: 'exponential', initialInterval: '1s', maxInterval: '30s', multiplier: 2 },
        }
      : retry;
  return {
    ...(policy === undefined ? {} : { retry: policy }),
    ...(timeout === undefined ? {} : { timeout: { execution: timeout } }),
  };
}
