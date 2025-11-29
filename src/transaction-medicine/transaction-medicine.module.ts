import { Module } from '@nestjs/common';
import { TransactionMedicineController } from './transaction-medicine.controller';
import { TransactionMedicineService } from './transaction-medicine.service';
import { DatabaseModule } from '../db/database.module';

@Module({
  controllers: [TransactionMedicineController],
  providers: [TransactionMedicineService],
  exports: [TransactionMedicineService],
  imports: [DatabaseModule],
})
export class TransactionMedicineModule {}
