import { expect, expectTypeOf, test } from 'vitest';
import { z } from 'zod';
import { definePackage, step } from '../src/index.js';
import type { Infer, JsonSchema, Shape } from '../src/index.js';
import { parse } from '../src/fields.js';

const order = {
  type: 'object',
  properties: {
    id: { type: 'string', minLength: 2, description: 'The order' },
    count: { type: 'integer', minimum: 1, default: 1 },
    kind: { enum: ['a', 'b'] },
    note: { type: ['string', 'null'] },
    lines: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        properties: { sku: { type: 'string', pattern: '^[A-Z]+$' }, price: { type: 'number' } },
        required: ['sku'],
        additionalProperties: false,
      },
    },
  },
  required: ['id', 'lines'],
} as const;

const describeInput = (input: Shape) =>
  definePackage({ id: 'p', steps: [step({ id: 's', input, run: () => ({}) })] }).describe().functions[0]!
    .metadata.input;

test('describes plain fields with the types of the engine', () => {
  expect(
    describeInput({
      a: 'string',
      b: { type: 'integer', required: false, description: 'How many' },
      c: 'object[]',
      d: { type: 'number', default: 1 },
    }),
  ).toEqual({
    customParameters: false,
    parameters: [
      { name: 'a', type: 'string', required: true, description: '' },
      { name: 'b', type: 'int', required: false, description: 'How many' },
      { name: 'c', type: '[]map', required: true, description: '' },
      { name: 'd', type: 'float64', required: false, description: '', default: 1 },
    ],
  });
});

test('describes a Zod schema', () => {
  const schema = z.object({
    id: z.string().describe('The order'),
    count: z.int().default(1),
    kind: z.enum(['a', 'b']).optional(),
    note: z.string().nullable(),
    tags: z.array(z.string()),
    lines: z.array(z.object({ sku: z.string() })),
    matrix: z.array(z.array(z.number())),
    value: z.union([z.string(), z.number()]),
  });
  const { customParameters, parameters } = describeInput(schema);
  expect(customParameters).toBe(false);
  expect(parameters.map((p) => [p.name, p.type, p.required])).toEqual([
    ['id', 'string', true],
    ['count', 'int', false],
    ['kind', 'string', false],
    ['note', 'any', false],
    ['tags', '[]string', true],
    ['lines', '[]map', true],
    ['matrix', '[]any', true],
    ['value', 'any', true],
  ]);
  expect(parameters[0]!.description).toBe('The order');
  expect(describeInput(z.looseObject({})).customParameters).toBe(true);
});

test('describes a JSON Schema', () => {
  expect(describeInput(order)).toEqual({
    customParameters: false,
    parameters: [
      { name: 'id', type: 'string', required: true, description: 'The order' },
      { name: 'count', type: 'int', required: false, description: '', default: 1 },
      { name: 'kind', type: 'any', required: false, description: '' },
      { name: 'note', type: 'any', required: false, description: '' },
      { name: 'lines', type: '[]map', required: true, description: '' },
    ],
  });
  expect(describeInput({ type: 'object', properties: 'string[]' }).parameters).toHaveLength(2);
});

test('describes the transport', () => {
  const pkg = definePackage({
    id: 'acme/erp',
    steps: [step({ id: 's', repeatable: true, run: () => ({}) })],
  });
  expect(pkg.describe({ transport: 'http', endpoint: 'https://a.b' })).toEqual({
    id: 'acme/erp',
    endpoint: 'https://a.b',
    functions: [
      {
        id: 's',
        metadata: {
          transport: 'http',
          repeatable: true,
          input: { customParameters: true, parameters: [] },
          output: { conditionalOutput: false, parameters: [] },
        },
      },
    ],
  });
});

test('refuses packages that cannot work', () => {
  const one = step({ id: 's', run: () => ({}) });
  expect(() => definePackage({ id: 'p', steps: [one, one] })).toThrow('two steps');
  expect(() => definePackage({ id: 'p', steps: [] })).toThrow('no steps');
  expect(() => describeInput(z.string() as never)).toThrow('must be an object');
});

test('checks plain fields and fills in defaults', async () => {
  const fields = {
    a: 'string',
    b: { type: 'integer', default: 2 },
    c: { type: 'string[]', required: false },
  } as const;
  await expect(parse(fields, { a: 'x', c: null }, 'input')).resolves.toEqual({ a: 'x', b: 2 });
  await expect(parse(fields, { b: 1.5, c: [1] }, 'input')).rejects.toThrow(
    'invalid input: a: is required; b: must be integer; c: must be string[]',
  );
});

test('checks a JSON Schema and fills in defaults', async () => {
  await expect(parse(order, { id: 'x1', lines: [{ sku: 'A' }], extra: 1 }, 'input')).resolves.toEqual({
    id: 'x1',
    count: 1,
    lines: [{ sku: 'A' }],
    extra: 1,
  });
  await expect(
    parse(order, { id: 'x', count: 0, kind: 'c', note: 1, lines: [{ sku: 'a', x: 1 }, {}] }, 'input'),
  ).rejects.toThrow(
    'invalid input: id: must have at least 2 characters; count: must be at least 1; kind: must be one of ["a","b"]; ' +
      'note: must be string or null; lines.0.sku: must match ^[A-Z]+$; lines.0.x: is not expected; lines.1.sku: is required',
  );
  await expect(parse(order, {}, 'output')).rejects.toThrow(
    'invalid output: id: is required; lines: is required',
  );
});

test.each<[JsonSchema, unknown, string | undefined]>([
  [{ const: { a: [1] } }, { a: [1] }, undefined],
  [{ const: { a: [1] } }, { a: [2] }, 'must be {"a":[1]}'],
  [{ type: 'integer' }, 1.5, 'must be integer'],
  [{ type: 'number' }, NaN, 'must be number'],
  [{ type: 'object' }, [], 'must be object'],
  [{ maxLength: 1 }, '👍', undefined],
  [{ maxLength: 1 }, 'ab', 'at most 1 characters'],
  [{ maximum: 1 }, 2, 'at most 1'],
  [{ exclusiveMinimum: 1 }, 1, 'more than 1'],
  [{ exclusiveMaximum: 1 }, 1, 'less than 1'],
  [{ maxItems: 1 }, [1, 2], 'at most 1 items'],
  [{ uniqueItems: true }, [{ a: 1 }, { a: 1 }], 'must not repeat'],
  [{ uniqueItems: false }, [1, 1], undefined],
  [{ anyOf: [{ type: 'string' }, { type: 'number' }] }, true, 'any of the options'],
  [{ oneOf: [{ minimum: 1 }, { minimum: 2 }] }, 1, undefined],
  [{ oneOf: [{ minimum: 1 }, { minimum: 2 }] }, 3, 'more than one'],
  [{ allOf: [{ minimum: 1 }, { maximum: 2 }] }, 3, 'at most 2'],
  [{ additionalProperties: { type: 'string' } }, { a: 1 }, 'v.a: must be string'],
  [{ $ref: '#/$defs/tree' }, { children: [{ children: [] }] }, undefined],
  [{ $ref: '#/$defs/tree' }, { children: [{ children: 1 }] }, 'v.children.0.children: must be array'],
])('checks %j with %j', async (schema, value, problem) => {
  const tree: JsonSchema = {
    type: 'object',
    properties: { children: { type: 'array', items: { $ref: '#/$defs/tree' } } },
  };
  const result = parse({ type: 'object', properties: { v: schema }, $defs: { tree } }, { v: value }, 'input');
  if (problem === undefined) await expect(result).resolves.toEqual({ v: value });
  else await expect(result).rejects.toThrow(problem);
});

const define = (schema: object) => () =>
  step({
    id: 's',
    input: { type: 'object', properties: { a: { type: 'array', items: schema } } },
    run: () => ({}),
  });

test('refuses a JSON Schema with something that it cannot check', () => {
  expect(define({ multipleOf: 2 })).toThrow(
    'does not check "multipleOf" of JSON Schema, used at #/properties/a/items',
  );
  expect(define({ $ref: '#/$defs/missing' })).toThrow('nothing at #/$defs/missing');
  expect(define({ $ref: 'https://example.com/a.json' })).toThrow('nothing at https');
  expect(define({ pattern: '(' })).toThrow(SyntaxError);
});

test('uses what a schema makes of the value', async () => {
  await expect(parse(z.object({ when: z.coerce.date() }), { when: '2026-01-02' }, 'input')).resolves.toEqual({
    when: new Date('2026-01-02'),
  });
  await expect(parse(z.object({ a: z.object({ b: z.string() }) }), { a: {} }, 'input')).rejects.toThrow(
    'a.b: ',
  );
});

test('the types of a step come from its shapes', () => {
  step({
    id: 's',
    input: {
      a: 'string',
      b: { type: 'number[]', required: false },
      c: { type: 'boolean', required: false, default: true },
    },
    output: { ok: 'boolean' },
    run: (input) => {
      expectTypeOf(input).toEqualTypeOf<{ a: string; c: boolean; b?: number[] | undefined }>();
      return { ok: true };
    },
  });
  step({
    id: 's',
    input: order,
    output: { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'] },
    run: (input) => {
      expectTypeOf(input).toEqualTypeOf<{
        id: string;
        count: number;
        kind?: 'a' | 'b' | undefined;
        note?: string | null | undefined;
        lines: { sku: string; price?: number | undefined }[];
      }>();
      return { ok: true };
    },
  });
  // A field can also be called `type` or `properties`.
  expectTypeOf<Infer<{ type: 'object'; properties: { type: 'object' } }>>().toEqualTypeOf<{
    type: Record<string, unknown>;
    properties: Record<string, unknown>;
  }>();
  const schema = z.object({ n: z.number().default(1) });
  expectTypeOf<Infer<typeof schema>>().toEqualTypeOf<{ n: number }>();
  // @ts-expect-error the output needs ok
  step({ id: 's', output: { ok: 'boolean' }, run: () => ({}) });
  step({
    id: 's',
    output: { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'] },
    // @ts-expect-error ok must be a boolean
    run: () => ({ ok: 'yes' }),
  });
  step({ id: 's', run: (input) => void expectTypeOf(input).toEqualTypeOf<Record<string, unknown>>() });
});
