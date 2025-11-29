import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { type DB, DRIZZLE_DB } from '../db/database.module';
import {
  admins,
  type NewPharmacist,
  type Pharmacist,
  PharmacistAdmin,
  pharmacists,
} from '../db/schema';
import { eq } from 'drizzle-orm';
import { hash } from 'bcrypt';

@Injectable()
export class PharmacistService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DB) {}

  async getAll(): Promise<Pharmacist[]> {
    const allPharmacists = this.db.select().from(pharmacists);

    if (!allPharmacists) {
      throw new NotFoundException();
    }

    return allPharmacists;
  }

  async getAllWithAdmin(): Promise<PharmacistAdmin[]> {
    return this.db
      .select({
        pharmacist: pharmacists,
        admin: admins,
      })
      .from(pharmacists)
      .leftJoin(admins, eq(pharmacists.id, admins.pharmacistId));
  }

  async getByEmail(email: string): Promise<PharmacistAdmin> {
    const [row] = await this.db
      .select({
        pharmacist: pharmacists,
        admin: admins,
      })
      .from(pharmacists)
      .where(eq(pharmacists.email, email))
      .leftJoin(admins, eq(admins.pharmacistId, pharmacists.id));

    if (!row) {
      throw new NotFoundException();
    }

    return row;
  }

  async getOne(id: number): Promise<Pharmacist> {
    const [pharmacist] = await this.db
      .select()
      .from(pharmacists)
      .where(eq(pharmacists.id, id));

    if (!pharmacist) {
      throw new NotFoundException();
    }

    return pharmacist;
  }

  async create(pharmacist: NewPharmacist): Promise<NewPharmacist> {
    try {
      pharmacist.password = await hash(pharmacist.password, 10);
      const [createdPharmacist] = await this.db
        .insert(pharmacists)
        .values(pharmacist satisfies NewPharmacist)
        .returning();

      if (!createdPharmacist) {
        throw new ConflictException();
      }

      return pharmacist;
    } catch (e) {
      throw new BadRequestException();
    }
  }

  async patch(id: number, pharmacist: Partial<Pharmacist>) {
    return this.db
      .update(pharmacists)
      .set(pharmacist)
      .where(eq(pharmacists.id, id));
  }

  async delete(id: number) {
    const pharmacist = await this.getOne(id);

    if (!pharmacist) {
      throw new NotFoundException('Pharmacist not found');
    }

    await this.db.delete(pharmacists).where(eq(pharmacists.id, id));
  }
}
