// The engine calls this server for each step.
import { createHandler, definePackage, FuseClient, step } from '@open-source-cloud/fuse';
import { toNodeHandler } from '@open-source-cloud/fuse/node';
import express from 'express';

const port = Number(process.env.PORT ?? 3000);

const greeter = definePackage({
  id: 'example/express',
  steps: [
    step({
      id: 'hello',
      input: { name: 'string' },
      output: { greeting: 'string' },
      run: ({ name }) => ({ greeting: `hello ${name}` }),
    }),
  ],
});

const app = express();
app.use(
  '/fuse',
  toNodeHandler(createHandler(greeter, { token: process.env.PACKAGE_WORKERS_TOKEN || false })),
);
app.listen(port, async () => {
  const client = new FuseClient({
    url: process.env.FUSE_URL ?? 'http://localhost:9090',
    apiKey: process.env.FUSE_API_KEY,
  });
  await client.registerPackage(greeter, { transport: 'http', endpoint: `http://localhost:${port}/fuse` });
  console.log('ready');
});
