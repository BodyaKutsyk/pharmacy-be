import {
  integer,
  numeric,
  pgTable,
  serial,
  varchar,
  timestamp,
  uuid,
  uniqueIndex,
  date,
  text,
  boolean,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { InferSelectModel, InferInsertModel, relations } from 'drizzle-orm';
import { medicineDosageUnit } from '../common/constants/db';

export const pharmacists = pgTable('pharmacists', {
  id: serial('id').primaryKey(),
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const admins = pgTable(
  'admins',
  {
    id: serial('id').primaryKey(),
    pharmacistId: integer('pharmacist_id')
      .notNull()
      .references(() => pharmacists.id),
  },
  (t) => ({
    pharmacistUnique: uniqueIndex('admins_pharmacist_id_uq').on(t.pharmacistId),
  }),
);

export const medicines = pgTable('medicine', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  price: numeric('price', { precision: 8, scale: 2 }).notNull().default('0.00'),
  country: varchar('country', { length: 255 }).notNull(),
  quantity: integer('quantity').notNull(),
  dosageUnit: varchar('dosage_unit', { length: 50 }),
  dosageValue: integer('dosage_value'),
  description: text('description'),
  expiryDate: date('expiry_date'),
  requiresPrescription: boolean('requires_prescription')
    .default(false)
    .notNull(),
  pharmacistId: integer('pharmacist_id')
    .references(() => pharmacists.id, { onDelete: 'cascade' })
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const customers = pgTable('customer', {
  id: serial('id').primaryKey(),
  phone: varchar('phone', { length: 255 }).notNull(),
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  birthDate: date({ mode: 'string' }).notNull(),
  pharmacistId: integer('pharmacist_id')
    .notNull()
    .references(() => pharmacists.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const transactions = pgTable('transaction', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerId: integer('customer_id').references(() => customers.id),
  pharmacistId: integer('pharmacist_id')
    .notNull()
    .references(() => pharmacists.id),
  totalValue: numeric('total_value', { precision: 8, scale: 2 })
    .default('0.00')
    .notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const transactionMedicines = pgTable(
  'transaction_medicine',
  {
    id: serial('id').primaryKey(),
    unitPrice: numeric('unit_price', { precision: 8, scale: 2 })
      .notNull()
      .default('0.00'),
    quantity: integer('quantity').notNull(),
    transactionId: uuid('transaction_id')
      .notNull()
      .references(() => transactions.id),
    medicineId: integer('medicine_id')
      .notNull()
      .references(() => medicines.id),
  },
  (t) => ({
    transactionMedicineUnique: uniqueIndex('transaction_medicine_id_uq').on(
      t.medicineId,
      t.transactionId,
    ),
  }),
);

export const adminRelation = relations(admins, ({ one, many }) => ({
  pharmacist: one(pharmacists, {
    fields: [admins.pharmacistId],
    references: [pharmacists.id],
  }),
}));

export const pharmacistRelation = relations(pharmacists, ({ many }) => ({
  customers: many(customers),
  medicines: many(medicines),
  transactions: many(transactions),
}));

export const customerRelation = relations(customers, ({ one, many }) => ({
  pharmacist: one(pharmacists, {
    fields: [customers.pharmacistId],
    references: [pharmacists.id],
  }),
  transactions: many(transactions),
}));

export const medicineRelation = relations(medicines, ({ one, many }) => ({
  pharmacist: one(pharmacists, {
    fields: [medicines.pharmacistId],
    references: [pharmacists.id],
  }),
  transactionMedicines: many(transactionMedicines),
}));

export const transactionRelation = relations(transactions, ({ one, many }) => ({
  pharmacist: one(pharmacists, {
    fields: [transactions.pharmacistId],
    references: [pharmacists.id],
  }),
  customer: one(customers, {
    fields: [transactions.customerId],
    references: [customers.id],
  }),
  transactionMedicines: many(transactionMedicines),
}));

export const transactionMedicineRelation = relations(
  transactionMedicines,
  ({ one }) => ({
    medicine: one(medicines, {
      fields: [transactionMedicines.medicineId],
      references: [medicines.id],
    }),
    transaction: one(transactions, {
      fields: [transactionMedicines.transactionId],
      references: [transactions.id],
    }),
  }),
);

export type Pharmacist = InferSelectModel<typeof pharmacists>;
export type NewPharmacist = InferInsertModel<typeof pharmacists>;
export type PharmacistAdmin = { pharmacist: Pharmacist; admin: Admin | null };

export type Admin = InferSelectModel<typeof admins>;
export type NewAdmin = InferInsertModel<typeof admins>;

export type Customer = InferSelectModel<typeof customers>;
export type NewCustomer = InferInsertModel<typeof customers>;

export type Medicine = InferSelectModel<typeof medicines>;
export type NewMedicine = InferInsertModel<typeof medicines>;

export type Transaction = InferSelectModel<typeof transactions>;
export type NewTransaction = InferInsertModel<typeof transactions>;

export type TransactionMedicine = InferSelectModel<typeof transactionMedicines>;
export type NewTransactionMedicine = InferInsertModel<
  typeof transactionMedicines
>;
