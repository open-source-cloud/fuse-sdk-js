import type { Infer, InferReturn, JsonSchema, Shape, StandardSchema } from '@open-source-cloud/fuse';
import type { ClassTransformOptions } from 'class-transformer';
import type { getMetadataStorage, validate, ValidationError } from 'class-validator';
import { createRequire } from 'node:module';

/** A class with decorators of class-validator and class-transformer. */
export type Dto<T extends object = object> = new () => T;

/** What a step of NestJS takes or returns: a shape of the core, or a DTO. */
export type StepShape = Shape | Dto;

/** The value that a method gets for a shape or a DTO. */
export type InferInput<S> = S extends StandardSchema ? Infer<S> : S extends Dto<infer T> ? T : Infer<S>;

/** The value that a method may return for a shape or a DTO. */
export type InferOutput<S> = S extends StandardSchema
  ? InferReturn<S>
  : S extends Dto<infer T>
    ? T
    : InferReturn<S>;

type Side = 'input' | 'output';

interface Validator {
  getMetadataStorage: typeof getMetadataStorage;
  validate: typeof validate;
}

interface Transformer {
  plainToInstance(type: Dto, value: unknown, options?: ClassTransformOptions): object;
  instanceToPlain(value: object): Record<string, unknown>;
}

// The numbers of `TransformationType` in class-transformer.
const transformations = { input: 0, output: 1 };

interface TransformerStorage {
  findExposeMetadata(target: unknown, property: string): { options: { name?: string } } | undefined;
  findTransformMetadatas(target: unknown, property: string, transformation: number): unknown[];
  getExposedProperties(target: unknown, transformation: number): string[];
  getExcludedProperties(target: unknown, transformation: number): string[];
}

const require = createRequire(import.meta.url);

function load<T>(module: string): T {
  try {
    return require(module) as T;
  } catch (cause) {
    throw new Error('fuse: a DTO in @FuseStep needs the packages class-validator and class-transformer', {
      cause,
    });
  }
}

// Loaded only when a step has a DTO, because the packages are optional.
const validator = () => load<Validator>('class-validator');
const transformer = () => load<Transformer>('class-transformer');
// The package exports no way to read its decorators.
const transformerStorage = () =>
  load<{ defaultMetadataStorage: TransformerStorage }>('class-transformer/cjs/storage.js')
    .defaultMetadataStorage;

/** Turns a DTO into a schema that the core understands, and leaves the other shapes as they are. */
export function toShape(shape: StepShape | undefined, side: Side): Shape | undefined {
  if (typeof shape !== 'function' || '~standard' in shape) return shape as Shape | undefined;
  const json = describe(shape, side);
  const convert = () => json;
  return {
    '~standard': {
      version: 1,
      vendor: 'class-validator',
      jsonSchema: { input: convert, output: convert },
      async validate(value) {
        const { plainToInstance, instanceToPlain } = transformer();
        // A returned object has the names of the class, so only the input is read with the decorators.
        const instance =
          value instanceof shape
            ? value
            : plainToInstance(shape, value, { ignoreDecorators: side === 'output' });
        const errors = await validator().validate(instance, { forbidUnknownValues: false });
        if (errors.length > 0) return { issues: errors.flatMap((error) => issuesOf(error, side)) };
        return { value: side === 'input' ? instance : instanceToPlain(instance) };
      },
    },
  } satisfies StandardSchema;
}

function issuesOf(
  error: ValidationError,
  side: Side,
  parents: string[] = [],
): { message: string; path: string[] }[] {
  const name = side === 'input' ? exposedName(error.target?.constructor, error.property) : error.property;
  const path = [...parents, name];
  return [
    ...Object.values(error.constraints ?? {}).map((message) => ({
      // The path already names the property.
      message: message.startsWith(`${error.property} `) ? message.slice(error.property.length + 1) : message,
      path,
    })),
    ...(error.children ?? []).flatMap((child) => issuesOf(child, side, path)),
  ];
}

function exposedName(type: unknown, property: string): string {
  return transformerStorage().findExposeMetadata(type, property)?.options.name ?? property;
}

interface Rule {
  /** Such as `isString`. */
  name?: string;
  type: string;
  each: boolean;
  constraints?: unknown[];
}

/** Describes the properties of a DTO. The engine needs only their types: class-validator checks the rest. */
function describe(type: Dto, side: Side): Record<string, unknown> {
  const rules = new Map<string, Rule[]>();
  for (const rule of validator().getMetadataStorage().getTargetValidationMetadatas(type, '', false, false))
    rules.set(rule.propertyName, [...(rules.get(rule.propertyName) ?? []), rule]);
  const storage = transformerStorage();
  const transformation = transformations[side];
  for (const property of storage.getExposedProperties(type, transformation))
    if (!rules.has(property)) rules.set(property, []);
  if (rules.size === 0)
    throw new TypeError(`fuse: the class ${type.name} has no properties with decorators of class-validator`);

  const excluded = new Set(storage.getExcludedProperties(type, transformation));
  const defaults = new type() as Record<string, unknown>;
  const properties: Record<string, JsonSchema> = {};
  const required: string[] = [];
  for (const [property, given] of rules) {
    if (excluded.has(property)) continue;
    const name = exposedName(type, property);
    const transformed = storage.findTransformMetadatas(type, property, transformation).length > 0;
    // A `@Transform` can take or return anything.
    properties[name] = transformed
      ? {}
      : schemaOf(given, Reflect.getMetadata('design:type', type.prototype, property));
    if (defaults[property] === undefined && !given.some((rule) => rule.type === 'conditionalValidation'))
      required.push(name);
  }
  return { type: 'object', properties, required };
}

const names = {
  integer: ['isInt'],
  number: ['isNumber', 'isPositive', 'isNegative', 'isDivisibleBy', 'min', 'max'],
  boolean: ['isBoolean'],
  object: ['isObject', 'isNotEmptyObject', 'isInstance'],
  string: [
    'isString',
    'isDate',
    'minDate',
    'maxDate',
    'isDateString',
    'isIso8601',
    'isEmail',
    'isUrl',
    'isUuid',
    'isLength',
    'minLength',
    'maxLength',
    'matches',
  ],
} as const;

/** Reads the type from the rules, and then from the type that TypeScript wrote down. What is not clear becomes any type. */
function schemaOf(rules: Rule[], declared: unknown): JsonSchema {
  const has = (known: readonly string[]) =>
    rules.some(({ name }) => name !== undefined && known.includes(name));
  const isList =
    declared === Array ||
    rules.some(({ each, name }) => each || name === 'isArray' || name?.startsWith('array') === true);
  const type = Object.entries(names).find(([, known]) => has(known))?.[0] as keyof typeof names | undefined;
  const item: JsonSchema =
    type !== undefined
      ? { type }
      : rules.some((rule) => rule.type === 'nestedValidation')
        ? { type: 'object' }
        : (typeOfOptions(rules) ?? typeOfClass(declared));
  return isList ? { type: 'array', items: item } : item;
}

function typeOfOptions(rules: Rule[]): JsonSchema | undefined {
  const isIn = rules.find(({ name }) => name === 'isIn')?.constraints?.[0];
  const options = isIn ?? rules.find(({ name }) => name === 'isEnum')?.constraints?.[1];
  if (!Array.isArray(options)) return undefined;
  const [type, ...others] = new Set(options.map((option) => typeof option));
  return others.length === 0 && (type === 'string' || type === 'number' || type === 'boolean')
    ? { type }
    : undefined;
}

function typeOfClass(type: unknown): JsonSchema {
  if (type === String || type === Date) return { type: 'string' };
  if (type === Number) return { type: 'number' };
  if (type === Boolean) return { type: 'boolean' };
  return {};
}
