<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-source-cloud/fuse-sdk-js/main/docs/images/fuse-logo-dark.svg">
    <img alt="Fuse" src="https://raw.githubusercontent.com/open-source-cloud/fuse-sdk-js/main/docs/images/fuse-logo-light.svg" width="280">
  </picture>
</p>

# @open-source-cloud/fuse

Runs your functions as steps of [Fuse](https://github.com/open-source-cloud/fuse) workflows, and starts workflows. It has no
dependencies and uses only web standards, so it works in Node.js 22.12 or later, in Bun and with any framework.

## Define a step

```ts
import { definePackage, step } from '@open-source-cloud/fuse';

const findOrder = step({
  id: 'find-order',
  input: { orderId: 'string', year: { type: 'integer', required: false, description: 'The year of the order' } },
  output: { total: 'number' },
  run: async ({ orderId, year }, { signal }) => ({ total: await findTotal(orderId, year, signal) }),
});

export const erp = definePackage({ id: 'acme/erp', steps: [findOrder] });
```

The SDK checks the input before `run` and the output after it, and TypeScript knows both. An error in `run` fails the step, and the
engine then follows the `retry` of the node.

### Describe the input and the output

`input` and `output` take any of these, and each can have its own. The same input in the three forms:

```ts
// Plain fields: the shortest
const input = {
  orderId: 'string',
  year: { type: 'integer', required: false },
} as const;

// Zod: finer rules, and values that it transforms
const input = z.object({
  orderId: z.string().min(4),
  year: z.int().min(2000).optional(),
});

// JSON Schema: finer rules without a library
const input = {
  type: 'object',
  properties: {
    orderId: { type: 'string', minLength: 4 },
    year: { type: 'integer', minimum: 2000 },
  },
  required: ['orderId'],
} as const;
```

In all of them `run` gets `{ orderId: string; year?: number }`. The `as const` keeps the types of plain fields and of a JSON Schema
that are in a variable. Inside
`step({ ... })` it is not needed.

- **Plain fields.** The types are `string`, `integer`, `number`, `boolean`, `object`, `any`, and lists of them such as `string[]`.
- **Zod** 4.2 or later. ArkType and other libraries with [Standard JSON Schema](https://standardschema.dev/json-schema) work the same way.
- **JSON Schema**, draft 2020-12. The SDK checks types, `enum`, `const`, limits, `pattern`, `items`, `additionalProperties`, `anyOf`, `oneOf`,
  `allOf` and `$ref` inside the schema, and fills in each `default`. `format` only informs. `step` throws when a schema has a keyword that
  the SDK does not check, so no rule is skipped in silence.

A value that does not fit fails the step, with the name of each field: `invalid input: orderId: must have at least 4 characters`.

## Tell the engine about it

```ts
await fuse.registerPackage(erp);
```

Do it once per change, for example in your deploy, with an API key that has the `write` scope. `erp.describe()` returns the same as JSON.

## Run the steps

There are two ways. Whoever builds the workflow sees no difference.

| | A worker | A handler |
| --- | --- | --- |
| Who opens the connection | Your program | The engine |
| Your program needs | A way out to the engine | An address that the engine reaches |
| Who decides how much runs at once | You, with `concurrency` | The engine |
| Good for | Long work, programs behind a firewall | Short calls, serverless functions |

### A worker

```ts
const fuse = new FuseClient({ url: 'https://fuse.example.com', apiKey: process.env.FUSE_API_KEY });
const worker = new FuseWorker(fuse, erp, { concurrency: 4 });
process.once('SIGTERM', () => worker.stop());
await worker.run();
```

Give it a key that can do nothing else: `fuse api-keys create erp --scopes worker --packages acme/erp`.

The worker says that it is alive while a step runs, repeats a result that did not arrive, and goes on when the engine comes back. `stop`
waits for the steps in progress, for up to `shutdownTimeout`, and gives the others to another worker. `run` rejects when the engine
refuses the worker, as with a wrong key.

Work that blocks the event loop for longer than the `lease` (1 minute) also blocks the signs of life, and another worker then gets the
step. Do such work in a worker thread, or set a longer `lease`.

### A handler

```ts
const handler = createHandler(erp, { token: process.env.PACKAGE_WORKERS_TOKEN! });

// Hono
app.post('/fuse/execute', (c) => handler(c.req.raw));

// Bun, and everything else that takes a Request and returns a Response
Bun.serve({ fetch: handler });

// Express, before express.json(), which refuses large requests
import { toNodeHandler } from '@open-source-cloud/fuse/node';
app.use('/fuse', toNodeHandler(handler));
```

Register the package with the address:

```ts
await fuse.registerPackage(erp, { transport: 'http', endpoint: 'https://app.example.com/fuse' });
```

`token` is the `PACKAGE_WORKERS_TOKEN` of the engine. `token: false` answers anyone who reaches the address.

## A step can be done twice

It is rare, but it happens: a machine stops after it charged a card and before it said so. `stepKey` is the same each time a step
of a run is done again. Save it with what you write, or send it to services that take an idempotency key:

```ts
run: ({ cents }, { stepKey }) => stripe.charges.create({ amount: cents }, { idempotencyKey: stepKey }),
```

Read [what Fuse guarantees](https://github.com/open-source-cloud/fuse/blob/main/docs/GUARANTEES.md). Fuse sends `stepKey` from
v0.38.0 on. With v0.37 it is the `execId`, which changes when somebody retries the step by hand.

## Start workflows

```ts
const { workflowId } = await fuse.startWorkflow('order-lookup', { input: { orderId: '1001' } });
const order = await fuse.waitForWorkflow(workflowId, { timeout: 60_000 });

// Both in one
const order = await fuse.runWorkflow('order-lookup', { input: { orderId: '1001' }, timeout: 60_000 });
```

A start that got no answer is repeated with the same `idempotencyKey`, so the workflow starts once. Waiting throws
`WorkflowFailedError` when the workflow fails or is cancelled. There are also `saveWorkflow`, `getWorkflowResult`, `cancelWorkflow`,
`resolveAwakeable`, and `request` for the rest of the API.

## Secrets and logs

An input can have the value of a secret. The SDK never logs inputs or outputs. The message of an error goes to the engine and stays in
the history of the workflow, so do not put secrets in it.
