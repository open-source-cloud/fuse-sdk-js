import 'reflect-metadata';
import { definePackage, step } from '../../fuse/src/index.js';
import { Exclude, Expose, Transform, Type } from 'class-transformer';
import {
  Allow,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Min,
  ValidateNested,
} from 'class-validator';
import { describe, expect, expectTypeOf, test } from 'vitest';
import { execute } from '../../fuse/src/execute.js';
import { FuseStep } from '../src/index.js';
import type { InferInput, InferOutput } from '../src/index.js';
import { stepOf } from '../src/decorators.js';
import { toShape } from '../src/dto.js';
import type { Dto } from '../src/index.js';

enum Method {
  Pix = 'pix',
  Card = 'card',
}

class Line {
  @Matches(/^[A-Z]+$/) sku!: string;
  @IsInt() @Min(1) amount = 1;

  get label() {
    return `${this.amount} ${this.sku}`;
  }
}

class Base {
  @IsUUID() id!: string;
}

class Order extends Base {
  @IsEnum(Method) method!: Method;
  @ValidateNested({ each: true }) @Type(() => Line) @ArrayMinSize(1) lines!: Line[];
  @IsOptional() @IsString({ each: true }) tags?: string[];
  @IsDate() @Type(() => Date) due!: Date;
  @Expose({ name: 'is_gift' }) @IsBoolean() isGift!: boolean;
  @Transform(({ value }) => Number(value)) @IsInt() total!: number;
  @IsIn([1, 2]) priority: number = 2;
  @Allow() extra: unknown;
}

class Receipt {
  @IsString() number!: string;
  @IsOptional() @IsDate() at?: Date;
  @Exclude() @IsOptional() @IsString() secret?: string;
}

const id = '0b5a1c1e-8d1b-4c53-9b6e-3f2a4a1c9d10';
const input = {
  id,
  method: 'pix',
  lines: [{ sku: 'A' }],
  due: '2026-01-02T00:00:00.000Z',
  is_gift: true,
  total: '5',
  extra: 1,
};

function packageOf(takes: Dto | undefined, returns: Dto | undefined, run: (value: never) => unknown) {
  return definePackage({
    id: 'p',
    steps: [
      step({
        id: 's',
        input: toShape(takes, 'input'),
        output: toShape(returns, 'output'),
        run: run as () => object,
      }),
    ],
  });
}

const run = (pkg: ReturnType<typeof packageOf>, value: Record<string, unknown>) =>
  execute(
    pkg,
    { packageId: 'p', functionId: 's', workflowId: 'w', execId: 'e', input: value },
    new AbortController().signal,
  );

describe('a DTO', () => {
  test('is described with the types of the engine', () => {
    const { metadata } = packageOf(Order, Receipt, () => ({})).describe().functions[0]!;
    const list = (parameters: typeof metadata.input.parameters) =>
      parameters.map((p) => [p.name, p.type, p.required]).toSorted();
    expect(list(metadata.input.parameters)).toEqual([
      ['due', 'string', true],
      ['extra', 'any', true],
      ['id', 'string', true],
      ['is_gift', 'bool', true],
      ['lines', '[]map', true],
      ['method', 'string', true],
      ['priority', 'float64', false],
      ['tags', '[]string', false],
      ['total', 'any', true],
    ]);
    expect(list(metadata.output.parameters)).toEqual([
      ['at', 'string', false],
      ['number', 'string', true],
    ]);
  });

  test('arrives as an instance, with its nested objects', async () => {
    let got!: Order;
    await run(
      packageOf(Order, undefined, (value: Order) => void (got = value)),
      input,
    );
    expect(got).toBeInstanceOf(Order);
    expect(got.lines[0]!.label).toBe('1 A');
    expect(got).toMatchObject({ due: new Date(input.due), isGift: true, total: 5, priority: 2 });
  });

  test('fails the step with the names of the fields', async () => {
    const wrong = {
      ...input,
      id: 1,
      lines: [{ sku: 'A' }, { sku: 'b', amount: 0 }],
      is_gift: 'x',
      method: 'cash',
    };
    const { status, data } = await run(
      packageOf(Order, undefined, () => expect.unreachable()),
      wrong,
    );
    expect(status).toBe('error');
    const message = data['error'] as string;
    expect(message).toMatch(/^invalid input: /);
    for (const part of [
      'id: must be a UUID',
      'lines.1.sku: must match /^[A-Z]+$/ regular expression',
      'lines.1.amount: must not be less than 1',
      'is_gift: must be a boolean value',
      'method: must be one of the following values: pix, card',
    ])
      expect(message).toContain(part);
    expect(message).not.toContain('lines.0');
  });

  test('checks what the method returns, and leaves out what it excludes', async () => {
    const at = new Date();
    const plain = packageOf(undefined, Receipt, () => ({ number: '1', at, secret: 'x' }));
    await expect(run(plain, {})).resolves.toEqual({ status: 'success', data: { number: '1', at } });
    const instance = packageOf(undefined, Receipt, () =>
      Object.assign(new Receipt(), { number: '2', secret: 'x' }),
    );
    await expect(run(instance, {})).resolves.toEqual({ status: 'success', data: { number: '2' } });
    const wrong = packageOf(undefined, Receipt, () => ({ number: 1 }));
    await expect(run(wrong, {})).resolves.toEqual({
      status: 'error',
      data: { error: 'invalid output: number: must be a string' },
    });
  });

  test('gives its types to the method', () => {
    expectTypeOf<InferInput<typeof Order>>().toEqualTypeOf<Order>();
    expectTypeOf<InferOutput<{ ok: 'boolean' }>>().toEqualTypeOf<{ ok: boolean }>();
    class Steps {
      @FuseStep('a', { input: Order, output: Receipt })
      a(order: Order) {
        return { number: order.id };
      }

      // @ts-expect-error the method takes another class
      @FuseStep('b', { input: Order })
      b(receipt: Receipt) {
        return { number: receipt.number };
      }

      // @ts-expect-error the method returns something else
      @FuseStep('c', { output: Receipt })
      c() {
        return { number: 1 };
      }
    }
    expect(stepOf(Steps.prototype.a)?.id).toBe('a');
  });

  test('needs decorators', () => {
    class Nothing {
      a?: string;
    }
    expect(() => FuseStep('a', { input: Nothing })).not.toThrow();
    expect(() => toShape(Nothing, 'input')).toThrow('the class Nothing has no properties with decorators');
    class List {
      @IsArray() items!: unknown[];
    }
    expect(
      packageOf(List, undefined, () => ({})).describe().functions[0]!.metadata.input.parameters[0]!.type,
    ).toBe('[]any');
  });
});
