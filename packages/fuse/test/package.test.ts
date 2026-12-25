import { expect, expectTypeOf, test } from 'vitest';
import { z } from 'zod';
import { definePackage, step } from '../src/index.js';
import type { Infer, Shape } from '../src/index.js';
import { parse } from '../src/fields.js';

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
  const schema = z.object({ n: z.number().default(1) });
  expectTypeOf<Infer<typeof schema>>().toEqualTypeOf<{ n: number }>();
  // @ts-expect-error the output needs ok
  step({ id: 's', output: { ok: 'boolean' }, run: () => ({}) });
  step({ id: 's', run: (input) => void expectTypeOf(input).toEqualTypeOf<Record<string, unknown>>() });
});
