interface JsonTypes {
  string: string;
  number: number;
  integer: number;
  boolean: boolean;
  null: null;
  array: readonly unknown[];
  object: object;
}

type JsonType = keyof JsonTypes;

/** The keywords of JSON Schema (draft 2020-12) that the SDK checks. `step` refuses a schema with any other. */
export interface JsonSchema {
  readonly type?: JsonType | readonly JsonType[];
  readonly enum?: readonly unknown[];
  readonly const?: unknown;
  readonly properties?: { readonly [name: string]: JsonSchema };
  readonly required?: readonly string[];
  readonly additionalProperties?: boolean | JsonSchema;
  readonly items?: JsonSchema;
  readonly minItems?: number;
  readonly maxItems?: number;
  readonly uniqueItems?: boolean;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly pattern?: string;
  readonly minimum?: number;
  readonly maximum?: number;
  readonly exclusiveMinimum?: number;
  readonly exclusiveMaximum?: number;
  readonly allOf?: readonly JsonSchema[];
  readonly anyOf?: readonly JsonSchema[];
  readonly oneOf?: readonly JsonSchema[];
  /** Only inside the same schema, such as `#/$defs/address`. */
  readonly $ref?: string;
  readonly $defs?: { readonly [name: string]: JsonSchema };
  /** What people and AI agents who build workflows read about the field. */
  readonly description?: string;
  /** The value when there is none. */
  readonly default?: unknown;
  /** Only informs: it is not checked, as in most validators. */
  readonly format?: string;
  readonly title?: string;
  readonly examples?: readonly unknown[];
  readonly deprecated?: boolean;
  readonly $schema?: string;
  readonly $id?: string;
  readonly $comment?: string;
}

/** A JSON Schema that a step can take: an object with its `properties`. */
export interface JsonObjectSchema extends JsonSchema {
  readonly type: 'object';
  readonly properties: { readonly [name: string]: JsonSchema };
}

type Simplify<T> = { [K in keyof T]: T[K] } & {};
type RequiredNames<S> = S extends { required: readonly (infer N)[] } ? N : never;
type PresentKeys<P, S> = {
  [K in keyof P]: K extends RequiredNames<S> ? K : P[K] extends { default: unknown } ? K : never;
}[keyof P];
type ObjectValue<S> = S extends { properties: infer P }
  ? Simplify<
      { -readonly [K in PresentKeys<P, S>]: InferJson<P[K]> } & {
        -readonly [K in Exclude<keyof P, PresentKeys<P, S>>]?: InferJson<P[K]> | undefined;
      }
    >
  : Record<string, unknown>;
type TypedValue<T, S> = T extends 'object'
  ? ObjectValue<S>
  : T extends 'array'
    ? (S extends { items: infer I } ? InferJson<I> : unknown)[]
    : T extends JsonType
      ? JsonTypes[T]
      : unknown;

/** The type of the values that fit a JSON Schema. */
export type InferJson<S> = S extends { const: infer C }
  ? C
  : S extends { enum: readonly (infer E)[] }
    ? E
    : S extends { anyOf: readonly (infer A)[] } | { oneOf: readonly (infer A)[] }
      ? InferJson<A>
      : S extends { type: infer T }
        ? TypedValue<T extends readonly (infer U)[] ? U : T, S>
        : unknown;

/** Tells a JSON Schema from plain fields, which can also have the names `type` and `properties`. */
export function isJsonSchema(value: object): value is JsonObjectSchema {
  const { type, properties } = value as { type?: unknown; properties?: unknown };
  return type === 'object' && isObject(properties) && typeof properties['type'] !== 'string';
}

/** Each returns what is wrong with a value, or `false`. They only look at values of the type they are about. */
const rules: { [K in keyof JsonSchema]?: (value: unknown, rule: never) => string | false } = {
  type: (value, types: JsonType | readonly JsonType[]) =>
    ![types].flat().some((type) => hasType(value, type)) && `must be ${[types].flat().join(' or ')}`,
  enum: (value, options: readonly unknown[]) =>
    !options.some((option) => same(option, value)) && `must be one of ${JSON.stringify(options)}`,
  const: (value, only: unknown) => !same(only, value) && `must be ${JSON.stringify(only)}`,
  minLength: (value, min: number) =>
    typeof value === 'string' && [...value].length < min && `must have at least ${min} characters`,
  maxLength: (value, max: number) =>
    typeof value === 'string' && [...value].length > max && `must have at most ${max} characters`,
  pattern: (value, pattern: string) =>
    typeof value === 'string' && !new RegExp(pattern, 'u').test(value) && `must match ${pattern}`,
  minimum: (value, min: number) => typeof value === 'number' && value < min && `must be at least ${min}`,
  maximum: (value, max: number) => typeof value === 'number' && value > max && `must be at most ${max}`,
  exclusiveMinimum: (value, min: number) =>
    typeof value === 'number' && value <= min && `must be more than ${min}`,
  exclusiveMaximum: (value, max: number) =>
    typeof value === 'number' && value >= max && `must be less than ${max}`,
  minItems: (value, min: number) =>
    Array.isArray(value) && value.length < min && `must have at least ${min} items`,
  maxItems: (value, max: number) =>
    Array.isArray(value) && value.length > max && `must have at most ${max} items`,
  uniqueItems: (value, unique: boolean) =>
    unique &&
    Array.isArray(value) &&
    value.some((item, index) => value.slice(0, index).some((other) => same(other, item))) &&
    'must not repeat items',
};

const structure = [
  'properties',
  'required',
  'additionalProperties',
  'items',
  'allOf',
  'anyOf',
  'oneOf',
  '$ref',
  '$defs',
];
const notes = [
  'description',
  'default',
  'format',
  'title',
  'examples',
  'deprecated',
  '$schema',
  '$id',
  '$comment',
];
const known = new Set([...Object.keys(rules), ...structure, ...notes]);

/** Throws when the SDK cannot check everything that a schema asks for, so that no rule is skipped in silence. */
export function assertSupported(root: JsonObjectSchema): void {
  const visit = (schema: JsonSchema | boolean, path: string): void => {
    if (typeof schema === 'boolean') return;
    for (const keyword of Object.keys(schema)) {
      if (!known.has(keyword))
        throw new TypeError(
          `fuse: the SDK does not check "${keyword}" of JSON Schema, used at ${path}. Use a schema library such as Zod for it`,
        );
    }
    if (schema.pattern !== undefined) new RegExp(schema.pattern, 'u').test('');
    if (schema.$ref !== undefined) resolve(root, schema.$ref);
    for (const group of ['properties', '$defs'] as const)
      for (const [name, child] of Object.entries(schema[group] ?? {}))
        visit(child, `${path}/${group}/${name}`);
    for (const group of ['allOf', 'anyOf', 'oneOf'] as const)
      for (const [index, child] of (schema[group] ?? []).entries()) visit(child, `${path}/${group}/${index}`);
    if (schema.items !== undefined) visit(schema.items, `${path}/items`);
    if (schema.additionalProperties !== undefined)
      visit(schema.additionalProperties, `${path}/additionalProperties`);
  };
  visit(root, '#');
}

/** Checks a value, adds what is wrong to `problems`, and returns the value with the defaults of the schema. */
export function checkJson(root: JsonObjectSchema, value: unknown, problems: string[]): unknown {
  return check(root, value, { root, path: '', problems });
}

interface Place {
  root: JsonSchema;
  path: string;
  problems: string[];
}

function check(schema: JsonSchema, given: unknown, place: Place): unknown {
  let value = given;
  for (const [keyword, rule] of Object.entries(rules)) {
    if (!Object.hasOwn(schema, keyword)) continue;
    const problem = rule(value, schema[keyword as keyof JsonSchema] as never);
    if (problem !== false) report(place, problem);
  }
  if (schema.$ref !== undefined) value = check(resolve(place.root, schema.$ref), value, place);
  for (const part of schema.allOf ?? []) value = check(part, value, place);
  if (schema.anyOf !== undefined) value = choose(schema.anyOf, value, place, false);
  if (schema.oneOf !== undefined) value = choose(schema.oneOf, value, place, true);
  if (Array.isArray(value)) return checkItems(schema, value, place);
  return isObject(value) ? checkProperties(schema, value, place) : value;
}

/** Returns the value as the first option that fits makes it. */
function choose(options: readonly JsonSchema[], value: unknown, place: Place, onlyOne: boolean): unknown {
  const fitting: unknown[] = [];
  for (const option of options) {
    const problems: string[] = [];
    const result = check(option, value, { ...place, problems });
    if (problems.length === 0) fitting.push(result);
  }
  if (fitting.length === 0) report(place, 'does not fit any of the options');
  else if (onlyOne && fitting.length > 1) report(place, 'fits more than one of the options');
  return fitting.length === 0 ? value : fitting[0];
}

function checkItems(schema: JsonSchema, value: unknown[], place: Place): unknown[] {
  const { items } = schema;
  return items === undefined ? value : value.map((item, index) => check(items, item, inside(place, index)));
}

function checkProperties(schema: JsonSchema, value: Record<string, unknown>, place: Place): unknown {
  const { properties = {}, required = [], additionalProperties: others = true } = schema;
  const result = { ...value };
  for (const [name, property] of Object.entries(properties)) {
    if (result[name] === undefined && property.default !== undefined)
      result[name] = structuredClone(property.default);
    if (result[name] !== undefined) result[name] = check(property, result[name], inside(place, name));
  }
  for (const name of required) if (result[name] === undefined) report(inside(place, name), 'is required');
  if (others === true) return result;
  for (const name of Object.keys(result)) {
    if (Object.hasOwn(properties, name) || result[name] === undefined) continue;
    if (others === false) report(inside(place, name), 'is not expected');
    else result[name] = check(others, result[name], inside(place, name));
  }
  return result;
}

function inside(place: Place, name: string | number): Place {
  return { ...place, path: place.path === '' ? String(name) : `${place.path}.${name}` };
}

function report({ path, problems }: Place, problem: string): void {
  problems.push(path === '' ? problem : `${path}: ${problem}`);
}

function resolve(root: JsonSchema, ref: string): JsonSchema {
  let found: unknown = ref === '#' || ref.startsWith('#/') ? root : undefined;
  for (const part of ref.split('/').slice(1)) {
    const name = decodeURIComponent(part).replaceAll('~1', '/').replaceAll('~0', '~');
    found = isObject(found) && Object.hasOwn(found, name) ? found[name] : undefined;
  }
  if (!isObject(found)) throw new TypeError(`fuse: the schema has nothing at ${ref}`);
  return found;
}

function hasType(value: unknown, type: JsonType): boolean {
  switch (type) {
    case 'null':
      return value === null;
    case 'array':
      return Array.isArray(value);
    case 'object':
      return isObject(value);
    case 'integer':
      return Number.isInteger(value);
    case 'number':
      return Number.isFinite(value);
    default:
      return typeof value === type;
  }
}

function same(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((item, index) => same(item, b[index]));
  if (!isObject(a) || !isObject(b)) return a === b;
  const names = Object.keys(a);
  return (
    names.length === Object.keys(b).length &&
    names.every((name) => Object.hasOwn(b, name) && same(a[name], b[name]))
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
