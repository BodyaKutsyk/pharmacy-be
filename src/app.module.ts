import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './db/database.module';
import { PharmacistService } from './pharmacist/pharmacist.service';
import { PharmacistModule } from './pharmacist/pharmacist.module';
import { AuthService } from './auth/auth.service';
import { AuthModule } from './auth/auth.module';
import { RolesGuard } from './common/guards/roles.guard';
import { AdminService } from './admin/admin.service';
import { AdminController } from './admin/admin.controller';
import { AdminModule } from './admin/admin.module';
import { AuthGuard } from './common/guards/auth.guard';
import { CustomerService } from './customer/customer.service';
import { CustomerController } from './customer/customer.controller';
import { CustomerModule } from './customer/customer.module';
import { MedicineService } from './medicine/medicine.service';
import { MedicineController } from './medicine/medicine.controller';
import { MedicineModule } from './medicine/medicine.module';
import { TransactionService } from './transaction/transaction.service';
import { TransactionModule } from './transaction/transaction.module';
import { TransactionMedicineController } from './transaction-medicine/transaction-medicine.controller';
import { TransactionMedicineService } from './transaction-medicine/transaction-medicine.service';
import { TransactionMedicineModule } from './transaction-medicine/transaction-medicine.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'], // якщо тримаєш у .env.local
    }),
    DatabaseModule,
    PharmacistModule,
    AuthModule,
    AdminModule,
    CustomerModule,
    MedicineModule,
    TransactionModule,
    TransactionMedicineModule,
  ],
  controllers: [
    AppController,
    AdminController,
    CustomerController,
    MedicineController,
    TransactionMedicineController,
  ],
  providers: [
    AppService,
    PharmacistService,
    AuthService,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    AdminService,
    CustomerService,
    MedicineService,
    TransactionService,
    TransactionMedicineService,
  ],
})
export class AppModule {}
