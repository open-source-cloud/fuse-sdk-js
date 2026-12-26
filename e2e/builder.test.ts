import { definePackage, FuseWorker, step, WorkflowFailedError, workflows } from '@open-source-cloud/fuse';
import type { WorkflowSchema } from '@open-source-cloud/fuse';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { client, unique } from './support.js';

const done: string[] = [];
const say = step({
  id: 'say',
  input: { text: 'string', fail: { type: 'boolean', default: false } },
  output: { text: 'string', size: 'integer' },
  run({ text, fail }) {
    if (fail) throw new Error(`cannot say ${text}`);
    done.push(text);
    return { text, size: text.length };
  },
});
const list = step({ id: 'list', output: { items: 'string[]' }, run: () => ({ items: ['a', 'bb', 'ccc'] }) });
const pkg = definePackage({ id: `test/${unique('builder')}` as 'test/builder', steps: [say, list] });
const worker = new FuseWorker(client, pkg, { concurrency: 8 });
const { workflow } = workflows(pkg);
// The name of the package is new in each run, and the types know it as test/builder.
const name = <S extends string>(id: S) => `${pkg.id}/${id}` as `test/builder/${S}`;

let running: Promise<void>;
beforeAll(async () => {
  await client.registerPackage(pkg);
  running = worker.run();
});
afterAll(async () => {
  await worker.stop();
  await running;
});

const about = () => ({ id: unique('built'), name: 'Built' });
async function run(schema: WorkflowSchema, input?: Record<string, unknown>) {
  const report = await client.request<{ errors?: unknown[]; warnings?: unknown[] }>(
    'POST',
    `/v1/schemas/${schema.id}/validate`,
    { body: schema },
  );
  expect(report).toMatchObject({ valid: true });
  expect(report.warnings ?? []).toEqual([]);
  await client.saveWorkflow(schema);
  return client.runWorkflow(schema.id, { ...(input === undefined ? {} : { input }), timeout: 20_000 });
}

test.concurrent('gives the output of a step to the next, and checks the input of the workflow', async () => {
  const schema = workflow(
    { ...about(), input: { who: 'string', times: { type: 'integer', required: false } } },
    (flow, input) => {
      const first = flow.run('first', name('say'), { text: input.who });
      return flow.run('second', name('say'), { text: first.text }).size;
    },
  );
  await expect(run(schema, { who: 'Ana' })).resolves.toBe(3);
  await expect(client.runWorkflow(schema.id, { input: { who: 1 }, timeout: 20_000 })).rejects.toThrow();
});

test.concurrent.each([
  [3, ['small', 'joined', 'end']],
  [30, ['large', 'larger', 'joined', 'end']],
])('follows the condition for %i', async (total, expected) => {
  const id = unique('x');
  const texts = (...items: string[]) => items.map((item) => `${id} ${item}`);
  const schema = workflow({ ...about(), input: { total: 'integer' } }, (flow, input) => {
    flow.if(
      'is-large',
      'total > 10',
      { total: input.total },
      {
        then: () => {
          flow.run('large', name('say'), { text: `${id} large` });
          flow.run('larger', name('say'), { text: `${id} larger` });
        },
        else: () => void flow.run('small', name('say'), { text: `${id} small` }),
      },
    );
    flow.run('joined', name('say'), { text: `${id} joined` });
    flow.if(
      'stops',
      'false',
      {},
      { then: () => void flow.run('never', name('say'), { text: `${id} never` }) },
    );
    return flow.run('end', name('say'), { text: `${id} end` }).text;
  });
  await expect(run(schema, { total })).resolves.toBe(`${id} end`);
  expect(done.filter((text) => text.startsWith(id))).toEqual(texts(...expected));
});

test.concurrent('joins parallel paths, and starts others after them', async () => {
  const schema = workflow(about(), (flow) => {
    const sizes: ReturnType<typeof speak>[] = [];
    const speak = (id: string, text: string) => flow.run(id, name('say'), { text }).size;
    flow.parallel(
      () => sizes.push(speak('a', '1')),
      () => {
        speak('b', '22');
        flow.if('never', 'false', {}, { then: () => void speak('no', 'no') });
        sizes.push(speak('c', '333'));
      },
    );
    flow.parallel(
      () => sizes.push(speak('d', '4444')),
      () => sizes.push(speak('e', '55555')),
    );
    return flow.run('sum', 'fuse/pkg/logic/sum', { values: sizes }).sum;
  });
  await expect(run(schema)).resolves.toBe(13);
});

test.concurrent('handles an error and goes on, or ends there', async () => {
  const handled = (stops: boolean) =>
    workflow(about(), (flow) => {
      flow.run(
        'bad',
        name('say'),
        { text: 'x', fail: true },
        {
          onError: () => {
            flow.run('fix', name('say'), { text: 'fixed' });
            if (stops) flow.end();
          },
        },
      );
      return flow.run('after', name('say'), { text: 'after' }).text;
    });
  await expect(run(handled(false))).resolves.toBe('after');
  const ignored = workflow(about(), (flow) => {
    flow.run('bad', name('say'), { text: 'x', fail: true }, { onError: () => {} });
    return flow.run('after', name('say'), { text: 'after' }).text;
  });
  await expect(run(ignored)).resolves.toBe('after');
  await expect(run(handled(true))).resolves.not.toBe('after');
});

test.concurrent('repeats steps for each item, with conditions and errors inside', async () => {
  const schema = workflow(about(), (flow) => {
    const { items } = flow.run('list', name('list'));
    const loop = flow.forEach(
      'each',
      items,
      ({ item, index }) => {
        flow.run('say', name('say'), { text: item });
        flow.if(
          'later',
          'index > 0',
          { index },
          {
            then: () =>
              void flow.run(
                'bad',
                name('say'),
                { text: item, fail: true },
                {
                  onError: () => void flow.run('fix', name('say'), { text: 'fixed' }),
                },
              ),
          },
        );
        flow.run('last', name('say'), { text: item });
      },
      { concurrency: 2 },
    );
    flow.run('after', name('say'), { text: 'after' });
    return loop.results;
  });
  const results = (await run(schema)) as { text: string }[];
  expect(results.map(({ text }) => text)).toEqual(['a', 'bb', 'ccc']);
});

test.concurrent('undoes steps when the run fails', async () => {
  const id = unique('undo');
  const schema = workflow(about(), (flow) => {
    const { text } = flow.run('book', name('say'), { text: `${id} booked` });
    flow.undo('book', name('say'), { text });
    flow.run('pay', name('say'), { text: 'x', fail: true });
  });
  await expect(run(schema)).rejects.toBeInstanceOf(WorkflowFailedError);
  expect(done.filter((text) => text.startsWith(id))).toHaveLength(2);
});
