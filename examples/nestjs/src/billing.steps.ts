import { Injectable } from '@nestjs/common';
import type { Infer, StepContext } from '@open-source-cloud/fuse';
import { FuseStep } from '@open-source-cloud/fuse-nestjs';
import { z } from 'zod';
import { PaymentsService } from './payments.service.js';

const Charge = z.object({ customer: z.string(), cents: z.int().positive() });

@Injectable()
export class BillingSteps {
  constructor(private readonly payments: PaymentsService) {}

  @FuseStep('charge-customer', { input: Charge, output: { receipt: 'string' } })
  async charge(input: Infer<typeof Charge>, { stepKey }: StepContext) {
    return { receipt: await this.payments.charge(input.customer, input.cents, stepKey) };
  }
}
