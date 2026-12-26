import type { Infer, InferReturn } from '../fields.js';
import type { StandardSchema } from '../standard-schema.js';

declare const type: unique symbol;

// oxlint-disable-next-line typescript/no-explicit-any -- a value that nobody described fits everywhere
type Any = any;

/** A value that is only known when the workflow runs, such as a field of the output of a step. */
export class Reference<T = unknown> {
  declare readonly [type]: T;

  /** @internal */
  constructor(
    readonly source: 'flow' | 'secret' | 'credential',
    readonly variable: string,
  ) {}

  /** Stops `${order.total}`, which would save the name of the object and not the value of the run. */
  toString(): never {
    throw new TypeError(
      `fuse: ${this.variable} is only known when the workflow runs, so it cannot be part of a text`,
    );
  }
}

/** A secret of the engine, by its name. Its value never appears in the workflow. */
export function secret(name: string): Reference<string> {
  return new Reference('secret', name);
}

/** A field of a credential of the engine, such as `crm.token`. */
export function credential(field: `${string}.${string}`): Reference<string> {
  return new Reference('credential', field);
}

type Known<T> = Exclude<T, null | undefined>;

/** Objects whose fields nobody described fit everywhere: the step that gets them checks them. */
type Loose<T> = unknown extends T
  ? Any
  : T extends readonly (infer I)[]
    ? Loose<I>[]
    : T extends object
      ? string extends keyof T
        ? Any
        : T
      : T;

/** The outputs of a step, or the input of the workflow: one reference for each field. */
export type References<T> = {
  readonly [K in keyof T]-?: Reference<Loose<Known<T[K]>>>;
};

const steps = new WeakMap<object, string>();

/** The references to the outputs of a step. Its fields do not need to be known while the program runs. */
export function referencesOf<T>(id: string): References<T> {
  const references = new Proxy(
    {},
    {
      get: (_, field) => (typeof field === 'string' ? new Reference('flow', `${id}.${field}`) : undefined),
    },
  );
  steps.set(references, id);
  return references as References<T>;
}

/** The id of the step that the references are of. */
export function stepOfReferences(value: object): string | undefined {
  return steps.get(value);
}

/** A value for the input of a step: known now, or a reference. A list can also have references to its items. */
export type Value<T> =
  | T
  | Reference<Known<T>>
  | (T extends readonly (infer I)[] ? readonly Reference<I>[] : never);

type OptionalKeys<T> = { [K in keyof T]-?: undefined extends T[K] ? K : never }[keyof T];

/** The input that a step takes from a workflow. */
export type ValuesFor<T> = { [K in Exclude<keyof T, OptionalKeys<T>>]: Value<T[K]> } & {
  [K in OptionalKeys<T>]?: Value<Known<T[K]>> | undefined;
};

type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type DataKeys<T> = {
  [K in keyof T]-?: T[K] extends (...args: never[]) => unknown
    ? never
    : Same<Pick<T, K>, Readonly<Pick<T, K>>> extends true
      ? never
      : K;
}[keyof T];

/** The data of a class, as it travels in JSON: no methods, no getters, and dates as text. */
type DataOf<T> = T extends Date
  ? string | Date
  : T extends readonly (infer I)[]
    ? DataOf<I>[]
    : T extends object
      ? { [K in DataKeys<T>]: DataOf<T[K]> }
      : T;

type Class = new () => object;
type WithDefault<P> = { [K in keyof P]: P[K] extends { default: unknown } ? K : never }[keyof P];
type DefaultsOptional<T, K> = Omit<T, K & keyof T> & Partial<Pick<T, K & keyof T>>;

/** What a workflow gives to a step whose input is described like this. */
export type GivenTo<S> = [S] extends [undefined]
  ? Record<string, Any>
  : S extends StandardSchema
    ? InferReturn<S>
    : S extends new () => infer T
      ? DataOf<T>
      : S extends { type: 'object'; properties: infer P extends object }
        ? DefaultsOptional<Infer<S>, WithDefault<P>>
        : DefaultsOptional<Infer<S>, WithDefault<S>>;

/** What a workflow reads from a step whose output is described like this. */
export type TakenFrom<S> = [S] extends [undefined]
  ? Record<never, never>
  : S extends StandardSchema
    ? Infer<S>
    : S extends new () => infer T
      ? DataOf<T>
      : Infer<S>;

export type { Class };
