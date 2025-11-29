import { Module } from '@nestjs/common';
import { DatabaseModule } from '../db/database.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { PharmacistModule } from '../pharmacist/pharmacist.module';

@Module({
  imports: [DatabaseModule, PharmacistModule],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
