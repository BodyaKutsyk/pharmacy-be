import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { CustomerService } from './customer.service';
import { type Response, type Request } from 'express';
import { CustomerDto } from './dto/customer.dto';
import { entityDiff } from '../common/utils/entityDiff';

@Controller('customer')
export class CustomerController {
  constructor(private customerService: CustomerService) {}

  @Get()
  async getAll() {
    return this.customerService.getAll();
  }

  @Get(':id')
  async getOne(@Res() res: Response, @Param('id') id: number) {
    try {
      return this.customerService.getOne(id);
    } catch {
      res.status(HttpStatus.NOT_FOUND);
    }
  }

  @Post()
  async create(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: Omit<CustomerDto, 'pharmacistId'>,
  ) {
    const { phone } = body;
    const { user } = req;

    if (!user) {
      res.status(HttpStatus.UNAUTHORIZED);
      return;
    }

    try {
      const customer = await this.customerService.getOneByPhone(phone);
      if (customer) {
        throw new BadRequestException('Customer is already registered');
      }

      const createdCustomer = await this.customerService.create({
        ...body,
        pharmacistId: user.sub,
      });
      res.status(HttpStatus.CREATED).send(createdCustomer);
    } catch (e) {
      throw e;
    }
  }

  @Patch(':id')
  async patch(
    @Res() res: Response,
    @Param('id') id: number,
    @Body() updateCustomerDto: CustomerDto,
  ) {
    try {
      const customer = await this.customerService.getOne(id);

      if (!customer) {
        res.status(HttpStatus.NOT_FOUND).send();
        return;
      }

      const target: typeof customer = { ...customer, ...updateCustomerDto };
      const { pharmacistId, ...updatedCustomer } = entityDiff(customer, target);
      await this.customerService.patch({ id: customer.id, ...updatedCustomer });
      res.sendStatus(HttpStatus.OK).send();
    } catch {
      res.status(HttpStatus.BAD_REQUEST).send();
    }
  }

  @Delete(':id')
  async delete(@Res() res: Response, @Param('id') id: number) {
    try {
      const customer = await this.customerService.getOne(id);
      if (!customer) {
        res.status(HttpStatus.NOT_FOUND);
        return;
      }

      await this.customerService.delete(id);
      res.status(HttpStatus.OK);
    } catch {
      res.status(HttpStatus.BAD_REQUEST);
    }
  }
}
