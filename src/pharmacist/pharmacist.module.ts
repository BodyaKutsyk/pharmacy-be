import { Module } from '@nestjs/common';
import { DatabaseModule } from '../db/database.module';
import { PharmacistController } from './pharmacist.controller';
import { PharmacistService } from './pharmacist.service';

@Module({
  imports: [DatabaseModule],
  exports: [PharmacistService],
  providers: [PharmacistService],
  controllers: [PharmacistController],
})
export class PharmacistModule {}
