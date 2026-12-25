// The same as the Express example, for Bun with Hono and a Zod schema: bun server.ts
import { createHandler, definePackage, FuseClient, step } from '@open-source-cloud/fuse';
import { Hono } from 'hono';
import { z } from 'zod';

const port = Number(process.env['PORT'] ?? 3000);

const greeter = definePackage({
  id: 'example/hono',
  steps: [
    step({
      id: 'hello',
      input: z.object({ name: z.string().min(1).describe('Who to greet') }),
      output: z.object({ greeting: z.string() }),
      run: ({ name }) => ({ greeting: `hello ${name}` }),
    }),
  ],
});

const handler = createHandler(greeter, { token: process.env['PACKAGE_WORKERS_TOKEN'] || false });
const app = new Hono().post('/fuse/execute', (c) => handler(c.req.raw));

export default { port, fetch: app.fetch };

const client = new FuseClient({
  url: process.env['FUSE_URL'] ?? 'http://localhost:9090',
  apiKey: process.env['FUSE_API_KEY'],
});
await client.registerPackage(greeter, { transport: 'http', endpoint: `http://localhost:${port}/fuse` });
console.log('ready');
