import { randomBytes } from 'node:crypto';
import { FuseClient } from '@open-source-cloud/fuse';

export const url = process.env['FUSE_URL'] ?? 'http://localhost:9090';
export const client = new FuseClient({ url });

export const unique = (name: string) => `${name}-${randomBytes(6).toString('hex')}`;

/** Saves a workflow with one step, which gets the input of the run, and returns its id. */
export async function workflow(
  step: string,
  inputs: string[],
  node: Record<string, unknown> = {},
  value = 'work',
) {
  const id = unique('sdk');
  await client.saveWorkflow({
    id,
    name: id,
    output: { value },
    nodes: [
      { id: 'start', function: 'fuse/pkg/debug/nil' },
      { id: 'work', function: step, ...node },
    ],
    edges: [
      {
        id: 'e',
        from: 'start',
        to: 'work',
        input: inputs.map((name) => ({ source: 'flow', variable: `start.${name}`, mapTo: name })),
      },
    ],
  });
  return id;
}
