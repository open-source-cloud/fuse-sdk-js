import { expect, expectTypeOf, test } from 'vitest';
import { z } from 'zod';
import { credential, definePackage, secret, step, workflows } from '../src/index.js';
import type { Reference } from '../src/index.js';

const findOrder = step({
  id: 'find-order',
  input: { orderId: 'string', year: { type: 'integer', default: 2026 } },
  output: { customer: 'string', total: 'number', lines: 'object[]' },
  run: () => ({ customer: 'Ana', total: 1, lines: [] }),
});
const book = step({
  id: 'book',
  input: z.object({ total: z.number(), note: z.string().optional() }),
  output: z.object({ booking: z.string() }),
  run: () => ({ booking: '1' }),
});
const cancel = step({ id: 'cancel', input: { booking: 'string' }, run: () => ({}) });
const { workflow } = workflows(definePackage({ id: 'acme/erp', steps: [findOrder, book, cancel] }));

const about = { id: 'w', name: 'W', input: { orderId: 'string', items: 'string[]' } } as const;
const ends = ({ edges }: ReturnType<typeof workflow>) => edges.map(({ id }) => id);

test('writes steps one after the other', () => {
  const schema = workflow({ ...about, timeout: { total: '1h' } }, (flow, input) => {
    const order = flow.run('find', 'acme/erp/find-order', { orderId: input.orderId }, { timeout: '10s' });
    const mail = flow.run(
      'mail',
      'fuse/pkg/email/send',
      { from: 'a@b.c', to: ['d@e.f'], text: order.customer, password: secret('MAIL') },
      { retry: 3 },
    );
    return mail.messageId;
  });
  expect(schema).toEqual({
    id: 'w',
    name: 'W',
    timeout: { total: '1h' },
    input: {
      schema: {
        type: 'object',
        properties: { orderId: { type: 'string' }, items: { type: 'array', items: { type: 'string' } } },
        required: ['orderId', 'items'],
      },
    },
    output: { value: 'mail.messageId' },
    nodes: [
      { id: 'start', function: 'fuse/pkg/debug/nil' },
      { id: 'find', function: 'acme/erp/find-order', timeout: { execution: '10s' } },
      {
        id: 'mail',
        function: 'fuse/pkg/email/send',
        retry: {
          maxAttempts: 3,
          backoff: { type: 'exponential', initialInterval: '1s', maxInterval: '30s', multiplier: 2 },
        },
      },
    ],
    edges: [
      {
        id: 'start->find',
        from: 'start',
        to: 'find',
        input: [{ source: 'flow', variable: 'start.orderId', mapTo: 'orderId' }],
      },
      {
        id: 'find->mail',
        from: 'find',
        to: 'mail',
        input: [
          { source: 'schema', value: 'a@b.c', mapTo: 'from' },
          { source: 'schema', value: ['d@e.f'], mapTo: 'to' },
          { source: 'flow', variable: 'find.customer', mapTo: 'text' },
          { source: 'secret', variable: 'MAIL', mapTo: 'password' },
        ],
      },
    ],
  });
  expect(JSON.parse(JSON.stringify(schema))).toEqual(schema);
});

test('joins the paths of a condition', () => {
  const schema = workflow(about, (flow, input) => {
    const order = flow.run('find', 'acme/erp/find-order', { orderId: input.orderId });
    flow.if(
      'large',
      'total > 10',
      { total: order.total },
      {
        then: () => void flow.run('book', 'acme/erp/book', { total: order.total }),
      },
    );
    flow.if(
      'named',
      'name != ""',
      { name: order.customer },
      {
        then: () => void flow.run('a', 'system/sleep', { duration: '1s' }),
        else: () => {
          flow.run('b', 'system/sleep', { duration: '1s' });
          flow.end();
        },
      },
    );
    flow.run('last', 'fuse/pkg/debug/nil');
  });
  expect(ends(schema)).toEqual([
    'start->find',
    'find->large',
    'large.then->book',
    'book->named',
    'large.else->named',
    'named.then->a',
    'named.else->b',
    'a->last',
  ]);
  expect(schema.nodes.find(({ id }) => id === 'named')?.merge).toEqual({ strategy: 'first' });
  const [left, right] = schema.edges.filter(({ to }) => to === 'named');
  expect(left!.input).toEqual(right!.input);
  expect(schema.edges[2]!.conditional).toEqual({ name: 'then', value: true });
  expect(schema.output).toBeUndefined();
});

test('runs paths at the same time, and handles errors', () => {
  const schema = workflow(about, (flow) => {
    let numbers: Reference<number>[] = [];
    flow.parallel(
      () => numbers.push(flow.run('a', 'fuse/pkg/logic/rand').rand),
      () => {},
      () => {
        const options = { onError: () => void flow.run('fix', 'fuse/pkg/debug/nil') };
        numbers.push(flow.run('b', 'fuse/pkg/logic/rand', { min: 1 }, options).rand);
      },
    );
    return flow.run('sum', 'fuse/pkg/logic/sum', { values: numbers });
  });
  expect(ends(schema)).toEqual(['start->a', 'start->b', 'b.error->fix', 'a->sum', 'b->sum', 'fix->sum']);
  expect(schema.edges[2]!.onError).toBe(true);
  expect(schema.edges[3]!.input).toEqual([
    { source: 'flow', variable: 'a.rand', mapTo: 'values' },
    { source: 'flow', variable: 'b.rand', mapTo: 'values' },
  ]);
  expect(schema.output).toEqual({ value: 'sum' });
});

test('repeats steps for each item', () => {
  const schema = workflow(about, (flow, input) => {
    const loop = flow.forEach(
      'orders',
      input.items,
      ({ item }) => {
        expectTypeOf(item).toEqualTypeOf<Reference<string>>();
        flow.run('find', 'acme/erp/find-order', { orderId: item });
      },
      { concurrency: 2 },
    );
    return loop.results;
  });
  expect(ends(schema)).toEqual(['start->orders', 'orders.each->find']);
  expect(schema.edges[1]!.conditional).toEqual({ name: 'each', value: 'each' });
  expect(schema.output).toEqual({ value: 'orders.results' });
});

test('undoes a step', () => {
  const schema = workflow(about, (flow) => {
    const { booking } = flow.run('book', 'acme/erp/book', { total: 1 });
    flow.undo('book', 'acme/erp/cancel', { booking }, { retry: 1, evenIfFailed: true });
  });
  expect(schema.nodes[1]!.undo).toMatchObject({
    function: 'acme/erp/cancel',
    input: [{ source: 'flow', variable: 'book.booking', mapTo: 'booking' }],
    retry: { maxAttempts: 1 },
    evenIfFailed: true,
  });
});

test('refuses workflows that could not run', () => {
  type Write = Parameters<typeof workflow<typeof about.input>>[1];
  const writing = (write: Write) => () => workflow(about, write);
  const nil = 'fuse/pkg/debug/nil';
  expect(writing(() => {})).toThrow('has no steps');
  expect(writing((flow) => void [flow.run('a', nil), flow.run('a', nil)])).toThrow('two steps with the id a');
  expect(writing((flow) => void flow.run('a.b', nil))).toThrow('can only have letters');
  expect(writing((flow) => void [flow.end(), flow.run('a', nil)])).toThrow('the path ended');
  expect(writing((flow) => flow.undo('a', nil))).toThrow('no step a to undo');
  expect(
    writing((flow) => {
      flow.parallel(
        () => void flow.run('a', 'fuse/pkg/logic/rand'),
        () => void flow.runUntyped('b', nil, { n: credential('a.b') }),
        () => void flow.runUntyped('c', nil, { n: flow.run('d', 'fuse/pkg/logic/rand').rand }),
      );
      flow.forEach('loop', [1], () => {});
    }),
  ).toThrow('the loop loop has no steps');
  expect(
    writing((flow, input) => void flow.runUntyped('a', nil, { headers: { id: input.orderId } })),
  ).toThrow('headers of a has start.orderId inside a value');
  expect(
    writing((flow, input) => void flow.runUntyped('a', nil, { text: `order ${String(input.orderId)}` })),
  ).toThrow('only known when the workflow runs');
  expect(
    writing((flow) => {
      let late: unknown;
      flow.forEach('loop', [1], ({ item }) => {
        late = flow.runUntyped('in', nil, { item })['x'];
      });
      flow.runUntyped('after', nil, { late });
    }),
  ).toThrow('after reads in.x, but in does not run before it');
  expect(
    writing((flow) => void flow.forEach('loop', [1], () => flow.parallel(() => void flow.run('a', nil)))),
  ).toThrow('does not run parallel paths inside the loop');
});

test('knows the steps and their types', () => {
  workflow(about, (flow, input) => {
    const order = flow.run('find', 'acme/erp/find-order', { orderId: input.orderId });
    expectTypeOf(order.total).toEqualTypeOf<Reference<number>>();
    // @ts-expect-error there is no such step
    flow.run('a', 'acme/erp/find-orders', {});
    // @ts-expect-error orderId is missing
    flow.run('b', 'acme/erp/find-order');
    // @ts-expect-error a number is not a text
    flow.run('c', 'acme/erp/find-order', { orderId: order.total });
    // @ts-expect-error the step has no such output
    void order.price;
    // @ts-expect-error the step has no such input
    flow.run('d', 'acme/erp/book', { total: 1, other: 2 });
    flow.run('e', 'fuse/pkg/brasilapi/fipe-brands-by-type', { vehicleType: 'carros' });
    // @ts-expect-error not one of the options
    flow.run('f', 'fuse/pkg/brasilapi/fipe-brands-by-type', { vehicleType: 'barcos' });
  });
  class Line {
    sku!: string;
    get label() {
      return this.sku;
    }
  }
  class Refund {
    lines!: Line[];
    at?: Date;
    total() {
      return 1;
    }
  }
  const elsewhere = workflows({ id: 'acme/billing', steps: { refund: { input: Refund, output: Refund } } });
  const { edges } = elsewhere.workflow({ id: 'w', name: 'W' }, (flow) => {
    const refund = flow.run('refund', 'acme/billing/refund', { lines: [{ sku: 'a' }], at: '2026-01-01' });
    // @ts-expect-error a method is not data
    void refund.total;
    // @ts-expect-error lines is missing
    flow.run('again', 'acme/billing/refund', {});
    return refund.lines;
  });
  expect(edges).toHaveLength(2);
  workflows().workflow({ id: 'w', name: 'W' }, (flow) => {
    flow.run('a', 'fuse/pkg/debug/nil');
    // @ts-expect-error the package is not there
    flow.run('b', 'acme/erp/cancel');
  });
});
