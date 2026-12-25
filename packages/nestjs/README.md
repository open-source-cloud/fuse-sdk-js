<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-source-cloud/fuse-sdk-js/main/docs/images/fuse-logo-dark.svg">
    <img alt="Fuse" src="https://raw.githubusercontent.com/open-source-cloud/fuse-sdk-js/main/docs/images/fuse-logo-light.svg" width="280">
  </picture>
</p>

# @open-source-cloud/fuse-nestjs

Turns methods of a NestJS application into steps of [Fuse](https://github.com/open-source-cloud/fuse) workflows. For NestJS 11 and 12, with
Express or Fastify.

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
