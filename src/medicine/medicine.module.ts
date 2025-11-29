import { Module } from '@nestjs/common';
import { DatabaseModule } from '../db/database.module';
import { MedicineController } from './medicine.controller';
import { MedicineService } from './medicine.service';

@Module({
  imports: [DatabaseModule],
  controllers: [MedicineController],
  exports: [MedicineService],
  providers: [MedicineService],
})
export class MedicineModule {}
