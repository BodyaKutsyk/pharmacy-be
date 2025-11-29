import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { type Request, type Response } from 'express';
import { TransactionDto } from './dto/transaction.dto';
import { entityDiff } from '../common/utils/entityDiff';
import { CustomerService } from '../customer/customer.service';
import { NewTransaction } from '../db/schema';

@Controller('transaction')
export class TransactionController {
  constructor(
    private readonly transactionService: TransactionService,
    private readonly customerService: CustomerService,
  ) {}

  @Get()
  async getAll(@Res() res: Response) {
    try {
      const transactions = await this.transactionService.getAll();
      res.send(transactions);
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST).send();
    }
  }

  @Get(':id')
  async getOne(@Res() res: Response, @Param(':id') id: string) {
    try {
      const transaction = await this.transactionService.getOne(id);
      res.send(transaction);
    } catch {
      res.sendStatus(HttpStatus.NOT_FOUND).send();
    }
  }

  @Post()
  async create(
    @Req() req: Request,
    @Res() res: Response,
    @Body() transaction: TransactionDto,
  ) {
    try {
      const { user } = req;

      if (!user) {
        throw new UnauthorizedException();
      }

      const { phone, ...rest } = transaction;
      const transactionData: NewTransaction = {
        ...rest,
        pharmacistId: +user?.sub,
      };
      if (phone) {
        const customer = await this.customerService.getOneByPhone(phone);
        transactionData.customerId = customer.id;
      }
      const id = await this.transactionService.create(transactionData);
      res.send(id);
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST).send();
    }
  }

  @Patch(':id')
  async update(
    @Res() res: Response,
    @Param('id') id: string,
    @Body() updateTransaction: TransactionDto,
  ) {
    try {
      const transaction = await this.transactionService.getOne(id);

      if (!transaction) {
        res.sendStatus(HttpStatus.NOT_FOUND).send();
        return;
      }

      const target = { ...transaction, ...updateTransaction };
      const updatedTransaction = entityDiff(transaction, target);
      await this.transactionService.patch(transaction.id, updatedTransaction);
      res.sendStatus(HttpStatus.OK).send();
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST).send();
    }
  }

  @Delete(':id')
  async delete(@Res() res: Response, @Param(':id') id: string) {
    try {
      await this.transactionService.delete(id);
      res.sendStatus(HttpStatus.OK).send();
    } catch {
      res.sendStatus(HttpStatus.NOT_FOUND).send();
    }
  }
}
