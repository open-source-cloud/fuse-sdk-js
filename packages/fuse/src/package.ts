import type { Parameter } from './fields.js';
import { parametersOf } from './fields.js';
import type { Step } from './step.js';

/** How the engine and the program meet: the program asks for steps (`pull`), or the engine calls an address of the program (`http`). */
export type Transport = { transport: 'pull' } | { transport: 'http'; endpoint: string };

/** A package as `PUT /v1/packages/{id}` takes it. */
export interface PackageDescription {
  id: string;
  endpoint?: string;
  tags?: Record<string, string>;
  functions: {
    id: string;
    tags?: Record<string, string>;
    metadata: {
      transport: 'pull' | 'http';
      repeatable?: boolean;
      input: { customParameters: boolean; parameters: Parameter[] };
      output: { conditionalOutput: boolean; parameters: Parameter[] };
    };
  }[];
}

export interface PackageDefinition<Id extends string = string, S extends Step = Step> {
  /** Such as `acme/erp`. Names under `fuse/` and `system` belong to the engine. */
  id: Id;
  steps: readonly S[];
  tags?: Record<string, string>;
}

/** The steps that a program offers to workflows. */
export class FusePackage<Id extends string = string, S extends Step = Step> {
  readonly id: Id;
  readonly steps: ReadonlyMap<string, S>;
  readonly #tags: Record<string, string> | undefined;

  constructor(definition: PackageDefinition<Id, S>) {
    if (definition.id === '') throw new TypeError('fuse: a package needs an id');
    const steps = new Map<string, S>();
    for (const step of definition.steps) {
      if (steps.has(step.id))
        throw new TypeError(`fuse: the package ${definition.id} has two steps with the id ${step.id}`);
      steps.set(step.id, step);
    }
    if (steps.size === 0) throw new TypeError(`fuse: the package ${definition.id} has no steps`);
    this.id = definition.id;
    this.steps = steps;
    this.#tags = definition.tags;
  }

  /** What the engine needs to know about the package. `FuseClient.registerPackage` sends it. */
  describe(how: Transport = { transport: 'pull' }): PackageDescription {
    return {
      id: this.id,
      ...(how.transport === 'http' ? { endpoint: how.endpoint } : {}),
      ...(this.#tags === undefined ? {} : { tags: this.#tags }),
      functions: [...this.steps.values()].map((step) => {
        const input = parametersOf(step.input, 'input');
        return {
          id: step.id,
          ...(step.tags === undefined ? {} : { tags: step.tags }),
          metadata: {
            transport: how.transport,
            ...(step.repeatable ? { repeatable: true } : {}),
            input: { customParameters: input.open, parameters: input.parameters },
            output: { conditionalOutput: false, parameters: parametersOf(step.output, 'output').parameters },
          },
        };
      }),
    };
  }
}

export function definePackage<const Id extends string, S extends Step>(
  definition: PackageDefinition<Id, S>,
): FusePackage<Id, S> {
  return new FusePackage(definition);
}
