import type { InferJson, JsonObjectSchema } from './json-schema.js';
import { checkJson, isJsonSchema } from './json-schema.js';
import type { StandardSchema, StandardTyped } from './standard-schema.js';
import { isStandardSchema } from './standard-schema.js';

interface ScalarTypes {
  string: string;
  integer: number;
  number: number;
  boolean: boolean;
  object: Record<string, unknown>;
  any: unknown;
}

type Scalar = keyof ScalarTypes;

/** The type of a field. `string[]` is a list of strings. */
export type FieldType = Scalar | `${Scalar}[]`;

/** A field with more than its type. */
export interface Field {
  type: FieldType;
  /** `true` when not set. */
  required?: boolean;
  /** What people and AI agents who build workflows read about the field. */
  description?: string;
  /** The value when the workflow gives none. */
  default?: unknown;
}

/** Fields by name, without any schema library: `{ orderId: 'string', total: { type: 'number', required: false } }`. */
export type Fields = Record<string, FieldType | Field>;

/**
 * What a step takes or returns: plain fields, a JSON Schema, or a schema of Zod 4.2+, ArkType or another library with
 * Standard JSON Schema.
 */
export type Shape = Fields | JsonObjectSchema | StandardSchema;

type TypeOf<T> = T extends `${infer S extends Scalar}[]`
  ? ScalarTypes[S][]
  : T extends Scalar
    ? ScalarTypes[T]
    : never;
type FieldValue<F> = F extends Field ? TypeOf<F['type']> : TypeOf<F>;
type OptionalKeys<F> = {
  [K in keyof F]: F[K] extends { required: false } ? (F[K] extends { default: unknown } ? never : K) : never;
}[keyof F];
type Simplify<T> = { [K in keyof T]: T[K] } & {};
type FieldsValue<F> = Simplify<
  { [K in Exclude<keyof F, OptionalKeys<F>>]: FieldValue<F[K]> } & {
    [K in OptionalKeys<F>]?: FieldValue<F[K]> | undefined;
  }
>;

/** The value that a step gets for a shape. */
export type Infer<S> = S extends StandardTyped
  ? NonNullable<S['~standard']['types']>['output']
  : S extends JsonObjectSchema
    ? InferJson<S>
    : S extends Fields
      ? FieldsValue<S>
      : Record<string, unknown>;

/** The value that a step may return for a shape. */
export type InferReturn<S> = S extends StandardTyped
  ? NonNullable<S['~standard']['types']>['input']
  : S extends JsonObjectSchema
    ? InferJson<S>
    : S extends Fields
      ? FieldsValue<S>
      : // `object` and not a record, so that values of an interface fit.
        object | void;

/** A parameter as the engine describes it. */
export interface Parameter {
  name: string;
  type: string;
  description: string;
  required: boolean;
  default?: unknown;
}

export interface Parameters {
  parameters: Parameter[];
  /** Whether names that are not in the list are allowed. */
  open: boolean;
}

const engineTypes: Record<Scalar, string> = {
  string: 'string',
  integer: 'int',
  number: 'float64',
  boolean: 'bool',
  object: 'map',
  any: 'any',
};

/** Describes a shape to the engine. */
export function parametersOf(shape: Shape | undefined, side: 'input' | 'output'): Parameters {
  if (shape === undefined) return { parameters: [], open: true };
  if (isStandardSchema(shape)) return parametersOfSchema(describeSchema(shape, side), side);
  if (isJsonSchema(shape)) return parametersOfSchema({ ...shape }, side);
  const parameters = Object.entries(shape).map(([name, given]) => {
    const field = fieldOf(given);
    return parameter(name, engineType(field.type), field.required ?? true, field);
  });
  return { parameters, open: false };
}

/** The JSON Schema of what a shape takes, and whether other names are allowed. */
export function jsonSchemaOf(shape: Shape): { schema: Record<string, unknown>; open: boolean } {
  if (isStandardSchema(shape) || isJsonSchema(shape)) {
    const { open } = parametersOf(shape, 'input');
    return { schema: isStandardSchema(shape) ? describeSchema(shape, 'input') : { ...shape }, open };
  }
  const fields = Object.entries(shape).map(([name, given]) => [name, fieldOf(given)] as const);
  return {
    schema: {
      type: 'object',
      properties: Object.fromEntries(fields.map(([name, field]) => [name, schemaOfField(field)])),
      required: fields
        .filter(([, field]) => (field.required ?? true) && field.default === undefined)
        .map(([name]) => name),
    },
    open: false,
  };
}

function schemaOfField({ type, description, default: value }: Field): JsonSchema {
  const item = type.replace('[]', '');
  const schema = item === 'any' ? {} : { type: item };
  return {
    ...(type.endsWith('[]') ? { type: 'array', items: schema } : schema),
    ...(description === undefined ? {} : { description }),
    ...(value === undefined ? {} : { default: value }),
  };
}

function fieldOf(given: FieldType | Field): Field {
  return typeof given === 'string' ? { type: given } : given;
}

function engineType(type: FieldType): string {
  const list = type.endsWith('[]');
  const name = engineTypes[(list ? type.slice(0, -2) : type) as Scalar];
  if (name === undefined) throw new TypeError(`fuse: unknown field type "${type}"`);
  return list ? `[]${name}` : name;
}

function parameter(
  name: string,
  type: string,
  required: boolean,
  extra: { description?: unknown; default?: unknown },
): Parameter {
  return {
    name,
    type,
    // The engine refuses a missing value of a required field, also when there is a default.
    required: required && extra.default === undefined,
    description: typeof extra.description === 'string' ? extra.description : '',
    ...(extra.default === undefined ? {} : { default: extra.default }),
  };
}

type JsonSchema = Record<string, unknown>;

function describeSchema(schema: StandardSchema, side: 'input' | 'output'): JsonSchema {
  const convert = schema['~standard'].jsonSchema?.[side];
  if (convert === undefined) {
    throw new TypeError(
      `fuse: this version of ${schema['~standard'].vendor} cannot describe its schemas as JSON Schema. Use Zod 4.2 or later, ArkType 2.1.28 or later, or plain fields`,
    );
  }
  return convert({ target: 'draft-2020-12' });
}

function parametersOfSchema(json: JsonSchema, side: 'input' | 'output'): Parameters {
  if (json['type'] !== 'object') throw new TypeError(`fuse: the ${side} of a step must be an object`);
  const properties = (json['properties'] ?? {}) as Record<string, JsonSchema>;
  const required = new Set((json['required'] ?? []) as string[]);
  const parameters = Object.entries(properties).map(([name, property]) => {
    const nullable = allowsNull(property);
    return parameter(
      name,
      nullable ? 'any' : typeOfSchema(property),
      required.has(name) && !nullable,
      property,
    );
  });
  const others = json['additionalProperties'];
  return { parameters, open: others === true || (typeof others === 'object' && others !== null) };
}

function allowsNull(schema: JsonSchema): boolean {
  const type = schema['type'];
  if (type === 'null' || (Array.isArray(type) && type.includes('null'))) return true;
  const options = schema['anyOf'] ?? schema['oneOf'];
  return Array.isArray(options) && options.some(allowsNull);
}

function typeOfSchema(schema: JsonSchema): string {
  const type = schema['type'];
  if (type === 'array') {
    const items = schema['items'];
    const item =
      typeof items === 'object' && items !== null && !allowsNull(items as JsonSchema)
        ? typeOfSchema(items as JsonSchema)
        : 'any';
    return item.startsWith('[]') ? '[]any' : `[]${item}`;
  }
  return typeof type === 'string' && Object.hasOwn(engineTypes, type) ? engineTypes[type as Scalar] : 'any';
}

/** Thrown when a value does not fit the shape of a step. */
export class InvalidDataError extends Error {
  override readonly name = 'InvalidDataError';
}

/** Checks a value against a shape and returns it, as the schema changed it. */
export async function parse(
  shape: Shape | undefined,
  value: Record<string, unknown>,
  side: 'input' | 'output',
): Promise<Record<string, unknown>> {
  if (shape === undefined) return value;
  const problems: string[] = [];
  let result: Record<string, unknown> = value;
  if (isStandardSchema(shape)) {
    const checked = await shape['~standard'].validate(value);
    if (checked.issues === undefined) result = checked.value as Record<string, unknown>;
    else problems.push(...checked.issues.map((issue) => `${pathOf(issue.path)}${issue.message}`));
  } else if (isJsonSchema(shape)) {
    result = checkJson(shape, value, problems) as Record<string, unknown>;
  } else {
    result = checkFields(shape, value, problems);
  }
  if (problems.length > 0) throw new InvalidDataError(`invalid ${side}: ${problems.join('; ')}`);
  return result;
}

function pathOf(path: ReadonlyArray<PropertyKey | { key: PropertyKey }> | undefined): string {
  if (path === undefined || path.length === 0) return '';
  return `${path.map((part) => String(typeof part === 'object' ? part.key : part)).join('.')}: `;
}

function checkFields(
  fields: Fields,
  value: Record<string, unknown>,
  problems: string[],
): Record<string, unknown> {
  const result = { ...value };
  for (const [name, given] of Object.entries(fields)) {
    const field = fieldOf(given);
    if (result[name] === undefined || result[name] === null) {
      if (field.default !== undefined) result[name] = structuredClone(field.default);
      else if (field.required ?? true) problems.push(`${name}: is required`);
      else delete result[name];
    } else if (!fits(field.type, result[name])) {
      problems.push(`${name}: must be ${field.type}`);
    }
  }
  return result;
}

function fits(type: FieldType, value: unknown): boolean {
  if (type.endsWith('[]')) {
    return Array.isArray(value) && value.every((item) => fits(type.slice(0, -2) as FieldType, item));
  }
  switch (type) {
    case 'any':
      return true;
    case 'integer':
      return Number.isInteger(value);
    case 'object':
      return typeof value === 'object' && value !== null && !Array.isArray(value);
    case 'number':
      return Number.isFinite(value);
    default:
      return typeof value === type;
  }
}
