import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { type DB, DRIZZLE_DB } from '../db/database.module';
import { Admin, admins, NewAdmin } from '../db/schema';
import { eq } from 'drizzle-orm';
import { PharmacistService } from '../pharmacist/pharmacist.service';

@Injectable()
export class AdminService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: DB,
    private pharmacistService: PharmacistService,
  ) {}

  async getAll() {
    return this.db.select().from(admins);
  }

  async getOne(pharmacistId: number) {
    const [admin] = await this.db
      .select()
      .from(admins)
      .where(eq(admins.pharmacistId, pharmacistId));

    return admin;
  }

  async create(pharmacistId: number) {
    const isExists = await this.getOne(pharmacistId);

    if (isExists) {
      throw new NotFoundException('Admin with this id is already exists');
    }

    try {
      const isPharmacistExists =
        await this.pharmacistService.getOne(pharmacistId);

      if (isPharmacistExists) {
        await this.db.insert(admins).values({ pharmacistId }).returning();
      }
    } catch {
      throw new NotFoundException('Pharmacist with this id does not exist');
    }
  }

  async patch(admin: Omit<Admin, 'pharmacistId'>) {
    const [updated] = await this.db
      .update(admins)
      .set(admin)
      .where(eq(admins.id, admin.id))
      .returning();
    return updated;
  }

  async delete(pharmacistId: number) {
    const isExists = await this.getOne(pharmacistId);
    if (!isExists) {
      throw new ConflictException('Admin with this ID is not exists');
    }
    await this.db.delete(admins).where(eq(admins.pharmacistId, pharmacistId));
  }
}
