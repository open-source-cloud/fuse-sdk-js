import type { Shape, StepContext, StepOptions } from '@open-source-cloud/fuse';
import 'reflect-metadata';
import { toShape } from './dto.js';
import type { InferInput, InferOutput, StepShape } from './dto.js';

export interface StepMetadata extends StepOptions<Shape | undefined, Shape | undefined> {
  id: string;
}

// Registered symbols, so that two copies of this package understand each other.
const stepKey = Symbol.for('fuse:nestjs:step');
const packageKey = Symbol.for('fuse:nestjs:package');

/** The options of a step. `input` and `output` can also be a class with decorators of class-validator. */
export interface FuseStepOptions<
  I extends StepShape | undefined,
  O extends StepShape | undefined,
> extends Omit<StepOptions<undefined, undefined>, 'input' | 'output'> {
  input?: I;
  output?: O;
}

/**
 * Turns a method of a provider into a step that workflows can use. The method gets the input and a `StepContext`:
 *
 * ```ts
 * @FuseStep('charge-customer', { input: Charge, output: { receipt: 'string' } })
 * async charge(input: Infer<typeof Charge>, context: StepContext) { ... }
 * ```
 *
 * `Charge` can be a schema, or a DTO, and then the method gets an instance of it.
 */
export function FuseStep<
  const I extends StepShape | undefined = undefined,
  const O extends StepShape | undefined = undefined,
>(id: string, options: FuseStepOptions<I, O> = {}) {
  return <M extends (input: InferInput<I>, context: StepContext) => InferOutput<O> | Promise<InferOutput<O>>>(
    _target: object,
    _name: string | symbol,
    descriptor: TypedPropertyDescriptor<M>,
  ): void => {
    const { input, output, ...others } = options;
    const metadata: StepMetadata = {
      ...others,
      id,
      input: toShape(input, 'input'),
      output: toShape(output, 'output'),
    };
    Reflect.defineMetadata(stepKey, metadata, descriptor.value!);
  };
}

/** Puts the steps of a class in another package than the `package` of `FuseModule`. */
export function FusePackage(id: string): ClassDecorator {
  return (target) => Reflect.defineMetadata(packageKey, id, target);
}

export function stepOf(method: unknown): StepMetadata | undefined {
  return typeof method === 'function' ? Reflect.getMetadata(stepKey, method) : undefined;
}

export function packageOf(type: object): string | undefined {
  return Reflect.getMetadata(packageKey, type);
}
