import { definePackage, step } from '@open-source-cloud/fuse';
import type { FusePackage, Step } from '@open-source-cloud/fuse';
import { Inject, Injectable } from '@nestjs/common';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';
import { packageOf, stepOf } from './decorators.js';
import { OPTIONS } from './options.js';
import type { FuseModuleOptions } from './options.js';

/** Finds the methods with `@FuseStep` in the application. */
@Injectable()
export class FuseSteps {
  #packages: readonly FusePackage[] | undefined;

  constructor(
    @Inject(OPTIONS) private readonly options: FuseModuleOptions,
    @Inject(DiscoveryService) private readonly discovery: DiscoveryService,
    @Inject(MetadataScanner) private readonly scanner: MetadataScanner,
  ) {}

  /** The packages of the application. Complete once all modules are ready. */
  packages(): readonly FusePackage[] {
    return (this.#packages ??= this.#find());
  }

  #find(): FusePackage[] {
    const byPackage = new Map<string, Step[]>();
    const seen = new Set<object>();
    for (const wrapper of [...this.discovery.getProviders(), ...this.discovery.getControllers()]) {
      const type = wrapper.metatype;
      const prototype: unknown = typeof type === 'function' ? type.prototype : undefined;
      if (type === null || typeof prototype !== 'object' || prototype === null) continue;
      for (const name of this.scanner.getAllMethodNames(prototype)) {
        const metadata = stepOf((prototype as Record<string, unknown>)[name]);
        if (metadata === undefined) continue;
        const where = `${type.name}.${name}`;
        if (!wrapper.isDependencyTreeStatic() || wrapper.isTransient) {
          throw new Error(
            `@FuseStep on ${where} needs a provider with the default scope: a step does not come from a request`,
          );
        }
        const instance = wrapper.instance as Record<string, (...args: unknown[]) => unknown>;
        // A provider with an alias is found more than once.
        if (seen.has(instance)) break;
        const id = packageOf(type) ?? this.options.package;
        if (id === undefined)
          throw new Error(
            `@FuseStep on ${where} has no package: set the package of FuseModule, or @FusePackage on the class`,
          );
        const found = byPackage.get(id) ?? [];
        // Through the instance on each call, so that spies and wrappers of the method work.
        found.push(step({ ...metadata, run: (input, context) => instance[name]!(input, context) as object }));
        byPackage.set(id, found);
      }
      if (wrapper.instance) seen.add(wrapper.instance);
    }
    return [...byPackage].map(([id, steps]) => definePackage({ id, steps }));
  }
}
