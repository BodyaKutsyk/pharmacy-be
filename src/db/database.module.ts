import { Module } from '@nestjs/common';
import { Pool } from 'pg';
import dotenv from 'dotenv';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
import 'dotenv/config';

export const DRIZZLE_DB = Symbol('DRIZZLE_DB');
export type DB = NodePgDatabase<typeof schema>;

@Module({
  providers: [
    {
      provide: DRIZZLE_DB,
      useFactory: async (): Promise<DB> => {
        const pool = new Pool({
          connectionString: process.env.DATABASE_URL,
          ssl: { rejectUnauthorized: false },
        });
        return drizzle(pool, { schema });
      },
    },
  ],
  exports: [DRIZZLE_DB],
})
export class DatabaseModule {}
