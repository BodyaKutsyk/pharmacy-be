import { Inject, Injectable } from '@nestjs/common';
import { type DB, DRIZZLE_DB } from '../db/database.module';
import { Customer, customers, type NewCustomer } from '../db/schema';
import { eq } from 'drizzle-orm';

type CustomerPatchPayload = { id: number } & Partial<
  Omit<Customer, 'id' | 'pharmacistId'>
>;

@Injectable()
export class CustomerService {
  constructor(@Inject(DRIZZLE_DB) private db: DB) {}

  async getAll() {
    return this.db.select().from(customers);
  }

  async getOne(id: number) {
    const [customer] = await this.db
      .select()
      .from(customers)
      .where(eq(customers.id, id));
    return customer;
  }

  async getOneByPhone(phone: string) {
    const [customer] = await this.db
      .select()
      .from(customers)
      .where(eq(customers.phone, phone));

    return customer;
  }

  async create(customer: NewCustomer) {
    const [newCustomer] = await this.db
      .insert(customers)
      .values(customer)
      .returning();

    return newCustomer;
  }

  async patch(customer: CustomerPatchPayload) {
    return this.db
      .update(customers)
      .set(customer)
      .where(eq(customers.id, customer.id))
      .returning();
  }

  async delete(id: number) {
    return this.db.delete(customers).where(eq(customers.id, id));
  }
}
