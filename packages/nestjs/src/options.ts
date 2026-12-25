import type { FuseClientOptions, WorkerOptions } from '@open-source-cloud/fuse';
import type { InjectionToken, ModuleMetadata, OptionalFactoryDependency } from '@nestjs/common';

export interface FuseModuleOptions extends FuseClientOptions {
  /** The package of the steps whose class has no `@FusePackage`, such as `acme/billing`. */
  package?: string;
  /** Takes the steps of each package from the engine. On when not set, unless there is an `httpPath`. */
  worker?: boolean | WorkerOptions;
  /**
   * With an `httpPath`: the `PACKAGE_WORKERS_TOKEN` of the engine. `false` answers anyone who reaches the address, which is only
   * safe in a network where nobody else can.
   */
  httpToken?: string | false;
  /**
   * Sends the packages to the engine when the application starts. It needs an `apiKey` with the `write` scope. With an
   * `httpPath`, `endpoint` is the address where the engine finds it. Off when not set.
   */
  register?: boolean | { endpoint: string };
}

export interface FuseModuleSettings {
  /** Lets the engine call the application at `{httpPath}/execute`, instead of the application asking for steps. */
  httpPath?: string;
}

export interface FuseModuleAsyncOptions extends FuseModuleSettings, Pick<ModuleMetadata, 'imports'> {
  inject?: (InjectionToken | OptionalFactoryDependency)[];
  // The types of what is injected are not known here.
  // oxlint-disable-next-line typescript/no-explicit-any
  useFactory: (...args: any[]) => FuseModuleOptions | Promise<FuseModuleOptions>;
}

export const OPTIONS = Symbol('fuse options');
export const SETTINGS = Symbol('fuse settings');
