import { Inject, Injectable } from '@nestjs/common';
import { type DB, DRIZZLE_DB } from '../db/database.module';
import {
  medicines,
  NewTransactionMedicine,
  TransactionMedicine,
  transactionMedicines,
} from '../db/schema';
import { and, eq, gte, sql } from 'drizzle-orm';

class InsufficientStockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InsufficientStockError';
  }
}

@Injectable()
export class TransactionMedicineService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DB) {}

  async getOne(id: number) {
    const [transactionMedicine] = await this.db
      .select()
      .from(transactionMedicines)
      .where(eq(transactionMedicines.id, id));

    return transactionMedicine;
  }

  async getAll() {
    return this.db.select().from(transactionMedicines);
  }

  async create(newTransactionItems: NewTransactionMedicine[]) {
    const insertedItems = await this.db.transaction(async (tx) => {
      const inserted = await tx
        .insert(transactionMedicines)
        .values(newTransactionItems)
        .returning();

      const updatePromises = inserted.map(async (item) => {
        const updatedResult = await tx
          .update(medicines)
          .set({
            quantity: sql`${medicines.quantity} - ${item.quantity}`,
          })
          .where(
            and(
              eq(medicines.id, item.medicineId),
              gte(medicines.quantity, item.quantity),
            ),
          );

        if (updatedResult.rowCount == 0) {
          throw new InsufficientStockError(
            `Insufficient stock for medicine ID: \`${item.medicineId}\``,
          );
        }
      });

      await Promise.all(updatePromises);

      return inserted;
    });

    return insertedItems;
  }

  async patch(id: number, newTransaction: Partial<TransactionMedicine>) {
    await this.db
      .update(transactionMedicines)
      .set(newTransaction)
      .where(eq(transactionMedicines.id, id));
  }

  async delete(id: number) {
    await this.db
      .delete(transactionMedicines)
      .where(eq(transactionMedicines.id, id));
  }
}
