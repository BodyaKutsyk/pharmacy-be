import { Module } from '@nestjs/common';
import { TransactionController } from './transaction.controller';
import { DatabaseModule } from '../db/database.module';
import { TransactionService } from './transaction.service';
import { CustomerModule } from '../customer/customer.module';

@Module({
  controllers: [TransactionController],
  imports: [DatabaseModule, CustomerModule],
  providers: [TransactionService],
  exports: [TransactionService],
})
export class TransactionModule {}
