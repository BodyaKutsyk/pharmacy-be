import { Inject, Injectable } from '@nestjs/common';
import { type DB, DRIZZLE_DB } from '../db/database.module';
import { Medicine, medicines, NewMedicine } from '../db/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class MedicineService {
  constructor(@Inject(DRIZZLE_DB) private db: DB) {}

  async getOne(id: number): Promise<Medicine> {
    const [medicine] = await this.db
      .select()
      .from(medicines)
      .where(eq(medicines.id, id));

    return medicine;
  }

  async getAll(): Promise<Medicine[]> {
    return this.db.select().from(medicines);
  }

  async create(medicine: NewMedicine) {
    return this.db.insert(medicines).values(medicine).returning();
  }

  async patch(id: number, medicine: Partial<NewMedicine>) {
    const [row] = await this.db
      .update(medicines)
      .set(medicine)
      .where(eq(medicines.id, id))
      .returning();

    return row;
  }

  async delete(id: number) {
    return this.db.delete(medicines).where(eq(medicines.id, id));
  }
}
