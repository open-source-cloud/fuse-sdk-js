import { jsonSchemaOf } from '../fields.js';
import type { Infer, Shape } from '../fields.js';
import type { FusePackage } from '../package.js';
import type { Step } from '../step.js';
import { FlowGraph, START } from './flow.js';
import type { Flow } from './flow.js';
import type { FuseFunctions } from './functions.js';
import type { WorkflowOptions, WorkflowSchema } from './schema.js';
import { Reference, referencesOf, stepOfReferences } from './values.js';
import type { Class, GivenTo, References, TakenFrom } from './values.js';

/** What a step takes and gives, without its code. In NestJS it can be a DTO. */
export interface StepTypes {
  input?: Shape | Class | undefined;
  output?: Shape | Class | undefined;
}

/** The steps of a package that runs elsewhere, or in NestJS. */
export interface PackageTypes {
  id: string;
  steps: Record<string, StepTypes>;
}

type FunctionOf<S extends StepTypes> = { input: GivenTo<S['input']>; output: TakenFrom<S['output']> };
type FunctionsOf<P> =
  P extends FusePackage<infer Id, infer S>
    ? { [K in S as `${Id}/${K['id']}`]: FunctionOf<K> }
    : P extends { id: infer Id extends string; steps: infer S extends Record<string, StepTypes> }
      ? { [K in keyof S & string as `${Id}/${K}`]: FunctionOf<S[K]> }
      : never;
type All<U> = (U extends unknown ? (value: U) => void : never) extends (value: infer I) => void ? I : never;

export interface WorkflowDefinition<I extends Shape | undefined> extends WorkflowOptions {
  id: string;
  /** What people see in lists. */
  name: string;
  /** What the workflow takes. The engine refuses to start it with anything else. */
  input?: I;
}

/** What the workflow gives: the output of a step, or one field of it. */
type Result = Reference | References<object> | void;

export interface WorkflowBuilder<F> {
  /** Writes a workflow, and returns it as the engine takes it. */
  workflow<const I extends Shape | undefined = undefined>(
    definition: WorkflowDefinition<I>,
    write: (flow: Flow<F>, input: References<Infer<I>>) => Result,
  ): WorkflowSchema;
}

/** Writes workflows with the steps of these packages and the functions of the engine. TypeScript knows them by name. */
export function workflows<const P extends readonly (FusePackage<string, Step> | PackageTypes)[]>(
  ..._packages: P
): WorkflowBuilder<FuseFunctions & ([] extends P ? unknown : All<FunctionsOf<P[number]>>)> {
  return {
    workflow({ input, ...definition }, write) {
      const graph = new FlowGraph();
      const result = write(graph as never, referencesOf(START) as never);
      if (graph.nodes.length === 1) throw new TypeError(`fuse: the workflow ${definition.id} has no steps`);
      const value = result instanceof Reference ? result.variable : result && stepOfReferences(result);
      return {
        ...definition,
        nodes: graph.nodes,
        edges: graph.edges,
        ...(input === undefined ? {} : { input: contractOf(input) }),
        ...(value === undefined ? {} : { output: { value } }),
      } as WorkflowSchema;
    },
  };
}

function contractOf(shape: Shape) {
  const { open, schema } = jsonSchemaOf(shape);
  return { schema, ...(open ? { strict: false } : {}) };
}
