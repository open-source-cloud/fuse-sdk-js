import { toBase64 } from './encoding.js';
import { parse } from './fields.js';
import type { FusePackage } from './package.js';
import type { StepContext } from './step.js';

/** The parts of a request for a step that both transports have. */
export interface StepRequest {
  packageId: string;
  functionId: string;
  workflowId: string;
  execId: string;
  stepKey?: string;
  environment?: string;
  input?: Record<string, unknown> | null;
  retry?: number;
  acceptsFiles?: boolean;
}

export interface StepOutput {
  status: 'success' | 'error';
  data: Record<string, unknown>;
  files?: { file: string; contentBase64: string }[];
}

/** Does a step. It never throws: an error becomes the output that fails the step. */
export async function execute(
  pkg: FusePackage,
  request: StepRequest,
  signal: AbortSignal,
): Promise<StepOutput> {
  try {
    const step = pkg.steps.get(request.functionId);
    if (step === undefined)
      throw new Error(`the package ${pkg.id} of this program has no step ${request.functionId}`);
    const files: { file: string; contentBase64: string }[] = [];
    const acceptsFiles = request.acceptsFiles ?? false;
    const context: StepContext = {
      packageId: request.packageId,
      stepId: request.functionId,
      workflowId: request.workflowId,
      execId: request.execId,
      stepKey: request.stepKey || request.execId,
      environment: request.environment ?? '',
      retry: request.retry ?? 0,
      signal,
      acceptsFiles,
      saveFile(file, content) {
        if (!acceptsFiles) throw new Error('this step cannot save files');
        files.push({ file, contentBase64: toBase64(content) });
      },
    };
    const input = await parse(step.input, request.input ?? {}, 'input');
    const returned = (await step.run(input as never, context)) ?? {};
    if (typeof returned !== 'object' || Array.isArray(returned))
      throw new TypeError('a step must return an object');
    const data = await parse(step.output, returned as Record<string, unknown>, 'output');
    return { status: 'success', data, ...(files.length > 0 ? { files } : {}) };
  } catch (error) {
    return failure(error);
  }
}

export function failure(error: unknown): StepOutput {
  return { status: 'error', data: { error: messageOf(error) } };
}

export function messageOf(error: unknown): string {
  return (error instanceof Error ? error.message || error.name : String(error)) || 'unknown error';
}
