import { Inject, Injectable } from '@nestjs/common';
import { type DB, DRIZZLE_DB } from '../db/database.module';
import { NewTransaction, Transaction, transactions } from '../db/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class TransactionService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DB) {}

  async getAll() {
    return this.db.select().from(transactions);
  }

  async getOne(id: string) {
    const [transaction] = await this.db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id));

    return transaction;
  }

  async create(transaction: NewTransaction) {
    const [row] = await this.db
      .insert(transactions)
      .values(transaction)
      .returning();

    return row.id;
  }

  async patch(id: string, transaction: Partial<Transaction>) {
    await this.db
      .update(transactions)
      .set(transaction)
      .where(eq(transactions.id, id));
  }

  async delete(id: string) {
    await this.db.delete(transactions).where(eq(transactions.id, id));
  }
}
