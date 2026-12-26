import { workflows } from '@open-source-cloud/fuse';
import { Refund } from './refund.dto.js';

// In NestJS the steps are methods, so the builder gets their types here.
const { workflow } = workflows({
  id: 'example/billing',
  steps: { 'refund-customer': { input: Refund, output: { receipt: 'string' } } },
});

export const refundWorkflow = workflow(
  {
    id: 'example-refund',
    name: 'Refund a customer',
    input: { customer: 'string', lines: 'object[]', reason: { type: 'string', required: false } },
  },
  (flow, { customer, lines, reason }) => {
    const refund = flow.run(
      'refund',
      'example/billing/refund-customer',
      { customer, lines, reason },
      { retry: 2 },
    );
    return refund.receipt;
  },
);
