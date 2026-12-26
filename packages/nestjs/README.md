<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-source-cloud/fuse-sdk-js/main/docs/images/fuse-logo-dark.svg">
    <img alt="Fuse" src="https://raw.githubusercontent.com/open-source-cloud/fuse-sdk-js/main/docs/images/fuse-logo-light.svg" width="280">
  </picture>
</p>

# @opensourcecloud/fuse-nestjs

Turns methods of a NestJS application into steps of [Fuse](https://github.com/open-source-cloud/fuse) workflows. For NestJS 11 and 12, with
Express or Fastify.

```bash
npm install @opensourcecloud/fuse @opensourcecloud/fuse-nestjs
```

```ts
@Module({
  imports: [
    FuseModule.forRoot({
      url: process.env.FUSE_URL!,
      apiKey: process.env.FUSE_API_KEY,
      package: 'acme/billing',
      worker: { concurrency: 4 },
    }),
  ],
  providers: [BillingSteps, PaymentsService],
})
export class AppModule {}
```

```ts
const Charge = z.object({ customer: z.string(), cents: z.int().positive() });

@Injectable()
export class BillingSteps {
  constructor(private readonly payments: PaymentsService) {}

  @FuseStep('charge-customer', { input: Charge, output: { receipt: 'string' } })
  async charge(input: Infer<typeof Charge>, { stepKey }: StepContext) {
    return { receipt: await this.payments.charge(input.customer, input.cents, stepKey) };
  }
}
```

A workflow uses it as `acme/billing/charge-customer`. TypeScript refuses a method that does not fit its `input` and `output`. The
[core package](https://github.com/open-source-cloud/fuse-sdk-js/tree/main/packages/fuse) explains steps, shapes, `stepKey` and what the worker does.

## The input and the output

`input` and `output` take plain fields, a Zod schema or a JSON Schema, as in the
[core package](https://github.com/open-source-cloud/fuse-sdk-js/tree/main/packages/fuse#describe-the-input-and-the-output), and also a DTO with
decorators of class-validator and class-transformer:

```ts
class Line {
  @IsString() sku!: string;
  @IsInt() @IsPositive() cents!: number;
}

class Refund {
  @IsString() customer!: string;
  @ValidateNested({ each: true }) @Type(() => Line) lines!: Line[];
  @IsOptional() @IsString() reason?: string;
}

@FuseStep('refund-customer', { input: Refund, output: { receipt: 'string' } })
async refund(refund: Refund) { ... }
```

The method gets an instance of `Refund`, transformed and checked. A DTO in `output` is checked too, and `@Exclude` and `@Expose` apply to what
the engine gets. For DTOs install `class-validator` and `class-transformer`; without DTOs the package does not need them.

- The engine gets the name and the type of each property, and whether it is required. Your program checks all other rules, also
  those of your own decorators.
- A property that is not clear from the decorators and from its TypeScript type becomes any type, as does one with `@Transform`.
- A value that does not fit fails the step with the name of each field, such as `invalid input: lines.1.cents: must be a positive number`.
  The `retry` of the node applies, as with any error of a step.

## Write workflows

The [builder of the core package](https://github.com/open-source-cloud/fuse-sdk-js/tree/main/packages/fuse#write-workflows) works here too. The steps are
methods, so give it their types. A DTO also works:

```ts
const { workflow } = workflows({
  id: 'acme/billing',
  steps: { 'refund-customer': { input: Refund, output: { receipt: 'string' } } },
});

export const refundWorkflow = workflow(
  { id: 'refund', name: 'Refund a customer', input: { customer: 'string', lines: 'object[]' } },
  (flow, { customer, lines }) => flow.run('refund', 'acme/billing/refund-customer', { customer, lines }),
);
```

Save it with the injected `FuseClient`, or in your deploy: `await fuse.saveWorkflow(refundWorkflow)`.

## More options

- **More than one package.** `@FusePackage('acme/stock')` on a class puts its steps in another package.
- **Stopping.** Call `app.enableShutdownHooks()`, so that the steps in progress end before the program does.
- **Registering.** `register: true` sends the packages to the engine when the application starts. It needs a key with the `write` scope.
  To keep such a key out of the application, register in your deploy with `FuseSteps.packages()` and `FuseClient.registerPackage`.
- **Starting workflows.** Inject `FuseClient`.
- **Options from other providers.** Use `FuseModule.forRootAsync({ inject: [ConfigService], useFactory: (config) => ({ ... }) })`.
- Guards, pipes, interceptors and request scoped providers do not apply to steps, because a step does not come from a request.

## When the engine calls the application

```ts
FuseModule.forRoot({
  url, apiKey,
  package: 'acme/billing',
  httpPath: 'fuse',
  httpToken: process.env.PACKAGE_WORKERS_TOKEN,
  register: { endpoint: 'https://app.example.com/fuse' },
});
```

This adds the route `POST /fuse/execute` and starts no worker. A global prefix or guard of the application also applies to it.
