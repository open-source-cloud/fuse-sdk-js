<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/fuse-logo-dark.svg">
    <img alt="Fuse" src="docs/images/fuse-logo-light.svg" width="280">
  </picture>
</p>

<p align="center">
  <strong>The JavaScript SDK of the Fuse workflow engine.</strong>
</p>

<p align="center">
  <a href="packages/fuse">Core</a> ·
  <a href="packages/nestjs">NestJS</a> ·
  <a href="examples">Examples</a> ·
  <a href="https://github.com/open-source-cloud/fuse">Fuse</a> ·
  <a href="https://docs.uranus.com.br/fuse/">Documentation</a>
</p>

<p align="center">
  <a href="https://github.com/open-source-cloud/fuse-sdk-js/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/open-source-cloud/fuse-sdk-js/actions/workflows/ci.yml/badge.svg"></a>
  <a href="package.json"><img alt="Node.js 22.12 or later" src="https://img.shields.io/badge/Node.js-22.12%2B-339933.svg"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-Apache_2.0-blue.svg"></a>
</p>

Turn functions of your program into steps of [Fuse](https://github.com/open-source-cloud/fuse) workflows, and start workflows from
your code. It works in Node.js and Bun, with Express, Hono, NestJS or no framework at all.

| Package | For |
| --- | --- |
| [`@open-source-cloud/fuse`](packages/fuse) | Any JavaScript or TypeScript program. No dependencies |
| [`@open-source-cloud/fuse-nestjs`](packages/nestjs) | NestJS 11 and 12, with decorators |

> The packages are not on npm yet, and the API can still change. They need Fuse v0.37.0 or later, and Node.js 22.12 or later.

## A step

```ts
import { definePackage, FuseClient, FuseWorker, step } from '@open-source-cloud/fuse';

const findOrder = step({
  id: 'find-order',
  input: { orderId: 'string' },
  output: { customer: 'string', total: 'number' },
  async run({ orderId }) {
    return await db.orders.find(orderId);
  },
});

const erp = definePackage({ id: 'acme/erp', steps: [findOrder] });
const fuse = new FuseClient({ url: process.env.FUSE_URL!, apiKey: process.env.FUSE_API_KEY });

const worker = new FuseWorker(fuse, erp, { concurrency: 4 });
process.once('SIGTERM', () => worker.stop());
await worker.run();
```

A workflow uses it as `acme/erp/find-order`. The worker asks the engine for steps, so your program needs no public address and
no open port. It can be next to a database behind a firewall.

`input` and `output` take plain fields, a Zod schema or a JSON Schema, as you prefer. With all of them the SDK checks the values and
TypeScript knows the types of `run`. [See the three side by side](packages/fuse/README.md#describe-the-input-and-the-output).

With NestJS, a method of a provider is a step, and a DTO of class-validator also works:

```ts
@Injectable()
export class BillingSteps {
  constructor(private readonly payments: PaymentsService) {}

  @FuseStep('charge-customer', { input: Charge, output: { receipt: 'string' } })
  async charge(input: Infer<typeof Charge>, { stepKey }: StepContext) {
    return { receipt: await this.payments.charge(input.customer, input.cents, stepKey) };
  }
}
```

## Start a workflow

The same client saves workflows, starts them and waits for the output:

```ts
await fuse.saveWorkflow({
  id: 'order-lookup',
  name: 'Look up an order',
  nodes: [
    { id: 'start', function: 'fuse/pkg/debug/nil' },
    { id: 'find', function: 'acme/erp/find-order' },
  ],
  edges: [
    {
      id: 'to-find',
      from: 'start',
      to: 'find',
      input: [{ source: 'flow', variable: 'start.orderId', mapTo: 'orderId' }],
    },
  ],
  output: { value: 'find' },
});

const order = await fuse.runWorkflow('order-lookup', { input: { orderId: '1001' } });
```

## Try it

```bash
docker run --rm -d -p 9090:9090 uranustechnologies/fuse:latest
pnpm install && pnpm build
FUSE_URL=http://localhost:9090 node examples/node-worker/worker.mjs
```

The other [examples](examples) are Express, Hono with Bun, and NestJS.

## Versions

The packages follow [Semantic Versioning](https://semver.org) and always have the same version. Under 1.0 a new minor version can
change the API, and its release notes say so. The commits decide the next version: [Contributing](CONTRIBUTING.md#versions) has the rules.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) shows how to set up the project, test it and open a pull request.

## License

[Apache 2.0](LICENSE)
