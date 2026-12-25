import { FuseClient, FuseWorker } from '@open-source-cloud/fuse';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { OPTIONS, SETTINGS } from './options.js';
import type { FuseModuleOptions, FuseModuleSettings } from './options.js';
import { FuseSteps } from './steps.js';

/** Registers the packages and runs their workers for as long as the application runs. */
@Injectable()
export class FuseRunner implements OnApplicationBootstrap, OnModuleDestroy {
  readonly #logger = new Logger('Fuse');
  readonly #workers: FuseWorker[] = [];

  constructor(
    @Inject(OPTIONS) private readonly options: FuseModuleOptions,
    @Inject(SETTINGS) private readonly settings: FuseModuleSettings,
    @Inject(FuseClient) private readonly client: FuseClient,
    @Inject(FuseSteps) private readonly steps: FuseSteps,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const packages = this.steps.packages();
    const { register, worker = this.settings.httpPath === undefined } = this.options;
    if (register) {
      if (this.settings.httpPath !== undefined && register === true)
        throw new Error('fuse: with an httpPath, register needs the endpoint where the engine finds it');
      const how =
        register === true
          ? ({ transport: 'pull' } as const)
          : ({ transport: 'http', endpoint: register.endpoint } as const);
      for (const pkg of packages) await this.client.registerPackage(pkg, how);
    }
    if (worker === false) return;
    for (const pkg of packages) {
      const running = new FuseWorker(this.client, pkg, {
        logger: this.#logger,
        ...(worker === true ? {} : worker),
      });
      this.#workers.push(running);
      running
        .run()
        .catch((error: unknown) =>
          this.#logger.error(error instanceof Error ? error.message : String(error)),
        );
      this.#logger.log(`Taking steps of ${pkg.id}: ${[...pkg.steps.keys()].join(', ')}`);
    }
  }

  /** The first hook of the shutdown, so that the steps in progress still have the rest of the application. */
  async onModuleDestroy(): Promise<void> {
    await Promise.all(this.#workers.map((worker) => worker.stop()));
  }
}
