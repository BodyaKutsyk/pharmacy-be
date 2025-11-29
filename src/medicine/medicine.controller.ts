import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { MedicineService } from './medicine.service';
import { type Request, type Response } from 'express';
import { MedicineDto } from './dto/medicine.dto';
import { entityDiff } from '../common/utils/entityDiff';

@Controller('medicine')
export class MedicineController {
  constructor(private medicineService: MedicineService) {}

  @Get()
  async getAll(@Res() res: Response) {
    try {
      const medicines = await this.medicineService.getAll();
      res.send(medicines);
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST);
    }
  }

  @Get(':id')
  async getOne(@Res() res: Response, @Param('id') id: number) {
    try {
      const medicine = await this.medicineService.getOne(id);
      res.send(medicine);
    } catch {
      res.sendStatus(HttpStatus.NOT_FOUND);
    }
  }

  @Post()
  async create(
    @Req() req: Request,
    @Res() res: Response,
    @Body() medicine: MedicineDto,
  ) {
    try {
      if (!req.user) {
        res.sendStatus(HttpStatus.UNAUTHORIZED);
        return;
      }

      const { sub } = req.user;

      await this.medicineService.create({
        ...medicine,
        pharmacistId: sub,
        price: req.body.price.toString(),
      });
      res.sendStatus(HttpStatus.CREATED).send();
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST);
    }
  }

  @Patch(':id')
  async patch(
    @Res() res: Response,
    @Body() updateMedicine: MedicineDto,
    @Param('id') id: number,
  ) {
    try {
      const medicine = await this.medicineService.getOne(id);

      if (!medicine) {
        res.sendStatus(HttpStatus.NOT_FOUND).send();
      }

      const target = {
        ...medicine,
        ...updateMedicine,
        price: updateMedicine.price.toString(),
      };
      const updatedMedicine = entityDiff(medicine, target);
      const updated = await this.medicineService.patch(id, updatedMedicine);
      res.send(updated);
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST).send();
    }
  }

  @Delete(':id')
  async delete(@Res() res: Response, @Param('id') id: number) {
    try {
      const medicine = await this.medicineService.getOne(id);
      if (!medicine) {
        throw new NotFoundException();
      }

      await this.medicineService.delete(id);
      res.sendStatus(HttpStatus.OK);
    } catch {
      throw new BadRequestException();
    }
  }
}
