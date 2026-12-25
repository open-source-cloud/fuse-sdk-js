import { createHandler } from '@open-source-cloud/fuse';
import type { FetchHandler } from '@open-source-cloud/fuse';
import { Body, Controller, Headers, HttpCode, HttpException, Inject, Post } from '@nestjs/common';
import type { Type } from '@nestjs/common';
import { OPTIONS } from './options.js';
import type { FuseModuleOptions } from './options.js';
import { FuseSteps } from './steps.js';

/** Makes the controller that the engine calls. It works with Express and Fastify, because it only uses Nest. */
export function controllerAt(path: string): Type {
  @Controller(path)
  class FuseController {
    #handler: FetchHandler | undefined;

    constructor(
      @Inject(OPTIONS) private readonly options: FuseModuleOptions,
      @Inject(FuseSteps) private readonly steps: FuseSteps,
    ) {
      if (!options.httpToken && options.httpToken !== false) {
        throw new Error(
          'fuse: with an httpPath, set httpToken to the token that the engine sends, or to false to answer anyone',
        );
      }
    }

    @Post('execute')
    @HttpCode(200)
    async execute(
      @Body() body: unknown,
      @Headers('authorization') authorization: string | undefined,
    ): Promise<unknown> {
      this.#handler ??= createHandler(this.steps.packages(), { token: this.options.httpToken! });
      const response = await this.#handler(
        new Request('http://fuse.invalid/execute', {
          method: 'POST',
          headers: { authorization: authorization ?? '' },
          body: JSON.stringify(body ?? null),
        }),
      );
      const answer = (await response.json()) as object;
      if (!response.ok) throw new HttpException(answer, response.status);
      return answer;
    }
  }
  return FuseController;
}
