// Takes its steps from the engine. It runs anywhere that reaches the engine, also behind a firewall.
import { definePackage, FuseClient, FuseWorker, step } from '@open-source-cloud/fuse';

// Stands for a database that the engine cannot reach.
const orders = new Map([
  ['1001', { customer: 'Ana', total: 120.5 }],
  ['1002', { customer: 'Bruno', total: 89.9 }],
]);

const erp = definePackage({
  id: 'example/erp',
  steps: [
    step({
      id: 'find-order',
      input: { orderId: { type: 'string', description: 'The number of the order' } },
      output: { customer: 'string', total: 'number' },
      run({ orderId }) {
        const order = orders.get(orderId);
        if (!order) throw new Error(`there is no order ${orderId}`);
        return order;
      },
    }),
  ],
});

const client = new FuseClient({
  url: process.env.FUSE_URL ?? 'http://localhost:9090',
  apiKey: process.env.FUSE_API_KEY,
});
// Once per change is enough, for example in your deploy, with a key that may write.
await client.registerPackage(erp);

const worker = new FuseWorker(client, erp, { concurrency: 4 });
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => worker.stop());
console.log('waiting for steps');
await worker.run();
