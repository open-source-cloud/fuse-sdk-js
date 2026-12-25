import { FuseClient } from '@open-source-cloud/fuse';
import { Module } from '@nestjs/common';
import type { DynamicModule, Provider } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { controllerAt } from './controller.js';
import { OPTIONS, SETTINGS } from './options.js';
import type { FuseModuleAsyncOptions, FuseModuleOptions, FuseModuleSettings } from './options.js';
import { FuseRunner } from './runner.js';
import { FuseSteps } from './steps.js';

/** Offers the methods with `@FuseStep` to a Fuse engine, and gives the application a `FuseClient`. */
@Module({})
export class FuseModule {
  static forRoot({ httpPath, ...options }: FuseModuleOptions & FuseModuleSettings): DynamicModule {
    return build({ provide: OPTIONS, useValue: options }, httpPath);
  }

  static forRootAsync({ imports, inject, useFactory, httpPath }: FuseModuleAsyncOptions): DynamicModule {
    return {
      ...build({ provide: OPTIONS, inject: inject ?? [], useFactory }, httpPath),
      imports: [DiscoveryModule, ...(imports ?? [])],
    };
  }
}

function build(options: Provider, httpPath: string | undefined): DynamicModule {
  return {
    module: FuseModule,
    global: true,
    imports: [DiscoveryModule],
    controllers: httpPath === undefined ? [] : [controllerAt(httpPath)],
    providers: [
      options,
      { provide: SETTINGS, useValue: httpPath === undefined ? {} : { httpPath } },
      {
        provide: FuseClient,
        inject: [OPTIONS],
        useFactory: (given: FuseModuleOptions) => new FuseClient(given),
      },
      FuseSteps,
      FuseRunner,
    ],
    exports: [FuseClient, FuseSteps],
  };
}
