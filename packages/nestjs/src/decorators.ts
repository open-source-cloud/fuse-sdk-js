import type { Infer, InferReturn, Shape, StepContext, StepOptions } from '@open-source-cloud/fuse';
import 'reflect-metadata';

export interface StepMetadata extends StepOptions<Shape | undefined, Shape | undefined> {
  id: string;
}

// Registered symbols, so that two copies of this package understand each other.
const stepKey = Symbol.for('fuse:nestjs:step');
const packageKey = Symbol.for('fuse:nestjs:package');

/**
 * Turns a method of a provider into a step that workflows can use. The method gets the input and a `StepContext`:
 *
 * ```ts
 * @FuseStep('charge-customer', { input: Charge, output: { receipt: 'string' } })
 * async charge(input: Infer<typeof Charge>, context: StepContext) { ... }
 * ```
 */
export function FuseStep<
  const I extends Shape | undefined = undefined,
  const O extends Shape | undefined = undefined,
>(id: string, options: StepOptions<I, O> = {}) {
  return <M extends (input: Infer<I>, context: StepContext) => InferReturn<O> | Promise<InferReturn<O>>>(
    _target: object,
    _name: string | symbol,
    descriptor: TypedPropertyDescriptor<M>,
  ): void => {
    Reflect.defineMetadata(stepKey, { ...options, id } satisfies StepMetadata, descriptor.value!);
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
