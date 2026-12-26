import type { Infer, InferReturn, Shape } from './fields.js';
import { assertSupported, isJsonSchema } from './json-schema.js';

/** What a step knows about the workflow that runs it. */
export interface StepContext {
  packageId: string;
  stepId: string;
  workflowId: string;
  /** The same in every automatic try of the step. */
  execId: string;
  /**
   * The same each time this step of this run is done again: after an error, a restart or a retry by hand. A step can be done
   * twice, so save the key with what you write, or send it to services that take an idempotency key. Engines before v0.38.0
   * do not send it, and then it is the `execId`.
   */
  stepKey: string;
  environment: string;
  /** How many times the step failed before. Always 0 over HTTP, where the engine does not send it. */
  retry: number;
  /** Ends when the result does not matter any more, as after a cancel. Pass it on to `fetch` and to your database. */
  signal: AbortSignal;
  /** `false` when the step cannot save files, as when an AI agent asked for it. */
  acceptsFiles: boolean;
  /** Saves a file in the engine with the result. The workflow chooses the name, so it must be one of the inputs of the step. */
  saveFile(file: string, content: string | Uint8Array): void;
}

export interface StepOptions<I extends Shape | undefined, O extends Shape | undefined> {
  /** What the step takes: plain fields, a JSON Schema or a schema of a library such as Zod. Without it the step gets whatever the workflow sends, unchecked. */
  input?: I;
  /** What the step returns, in any of the same forms. */
  output?: O;
  /** Says that doing the step twice with the same input does no more than doing it once. */
  repeatable?: boolean;
  tags?: Record<string, string>;
}

export type StepFunction<I, O> = (
  input: Infer<I>,
  context: StepContext,
) => InferReturn<O> | Promise<InferReturn<O>>;

export interface StepDefinition<I extends Shape | undefined, O extends Shape | undefined> extends StepOptions<
  I,
  O
> {
  /** The name of the step in its package, such as `find-order`. */
  id: string;
  run: StepFunction<I, O>;
}

/** A function of your program that workflows can use. */
export interface Step<
  Id extends string = string,
  I extends Shape | undefined = Shape | undefined,
  O extends Shape | undefined = Shape | undefined,
> {
  readonly id: Id;
  readonly input: I;
  readonly output: O;
  readonly repeatable: boolean;
  readonly tags: Record<string, string> | undefined;
  readonly run: (input: never, context: StepContext) => unknown;
}

/** Defines a step. The types of `run` come from `input` and `output`. */
export function step<
  const I extends Shape | undefined = undefined,
  const O extends Shape | undefined = undefined,
  const Id extends string = string,
>(definition: StepDefinition<I, O> & { id: Id }): Step<Id, I, O> {
  if (definition.id === '') throw new TypeError('fuse: a step needs an id');
  for (const shape of [definition.input, definition.output])
    if (shape !== undefined && isJsonSchema(shape)) assertSupported(shape);
  return {
    id: definition.id,
    input: definition.input as I,
    output: definition.output as O,
    repeatable: definition.repeatable ?? false,
    tags: definition.tags,
    run: definition.run,
  };
}
