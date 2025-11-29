import {
  Controller,
  Get,
  Patch,
  Delete,
  Post,
  HttpStatus,
  Res,
  Param,
  Body,
  Req,
  NotFoundException,
} from '@nestjs/common';
import { TransactionMedicineService } from './transaction-medicine.service';
import { type Request, type Response } from 'express';
import { TransactionMedicineDto } from './dto/transaction-medicine.dto';
import { entityDiff } from '../common/utils/entityDiff';
import { NewTransaction, NewTransactionMedicine } from '../db/schema';

@Controller('transaction-medicine')
export class TransactionMedicineController {
  constructor(
    private readonly transactionMedicineService: TransactionMedicineService,
  ) {}

  @Get()
  async getAll(@Res() res: Response) {
    try {
      return await this.transactionMedicineService.getAll();
    } catch {
      res.sendStatus(HttpStatus.NOT_FOUND).send();
    }
  }

  @Get(':id')
  async getOne(@Res() res: Response, @Param('id') id: number) {
    try {
      return await this.transactionMedicineService.getOne(id);
    } catch {
      res.sendStatus(HttpStatus.NOT_FOUND).send();
    }
  }

  @Post()
  async create(
    @Res() res: Response,
    @Body() rawTransactionMedicine: TransactionMedicineDto,
  ) {
    try {
      const transactionMedicines: NewTransactionMedicine[] =
        rawTransactionMedicine.medicines.map((medicine) => ({
          ...medicine,
          transactionId: rawTransactionMedicine.transactionId,
        }));
      await this.transactionMedicineService.create(transactionMedicines);
      res.sendStatus(HttpStatus.CREATED).send();
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST).send();
    }
  }

  @Patch(':id')
  async patch(
    @Res() res: Response,
    @Param('id') id: number,
    @Body() updateTransactionMedicine: TransactionMedicineDto,
  ) {
    try {
      const transactionMedicine =
        await this.transactionMedicineService.getOne(id);
      if (!transactionMedicine) {
        res.sendStatus(HttpStatus.NOT_FOUND).send();
        return;
      }

      const target = { ...transactionMedicine, updateTransactionMedicine };
      const updatedTransactionMedicine = entityDiff(
        transactionMedicine,
        target,
      );

      await this.transactionMedicineService.patch(
        id,
        updatedTransactionMedicine,
      );
      res.sendStatus(HttpStatus.OK).send();
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST).send();
    }
  }

  @Delete(':id')
  async delete(@Res() res: Response, @Param('id') id: number) {
    try {
      const transactionMedicine =
        await this.transactionMedicineService.getOne(id);

      if (!transactionMedicine) {
        res.sendStatus(HttpStatus.NOT_FOUND).send();
        return;
      }

      await this.transactionMedicineService.delete(id);
      res.sendStatus(HttpStatus.OK).send();
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST).send();
    }
  }
}
