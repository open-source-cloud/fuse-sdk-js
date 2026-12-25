import { Injectable } from '@nestjs/common';

@Injectable()
export class PaymentsService {
  // Stands for a table with a unique column for the key.
  private readonly receipts = new Map<string, string>();

  /** A step can be done twice. The key is the same both times, so the customer pays once. */
  async charge(customer: string, cents: number, key: string): Promise<string> {
    const before = this.receipts.get(key);
    if (before !== undefined) return before;
    const receipt = `${customer}-${cents}`;
    this.receipts.set(key, receipt);
    return receipt;
  }
}
