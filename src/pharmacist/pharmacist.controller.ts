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
  Res,
} from '@nestjs/common';
import { PharmacistService } from './pharmacist.service';
import { PharmacistDto } from './dto/pharmacist.dto';
import { type Response } from 'express';
import { Role } from '../common/constants/meta-keys';
import { Roles } from '../common/decorators/roles.decorator';
import { entityDiff } from '../common/utils/entityDiff';
import { Public } from '../common/decorators/auth.decorator';

@Controller('pharmacist')
export class PharmacistController {
  constructor(private readonly pharmacistService: PharmacistService) {}

  @Roles(Role.Admin)
  @Get()
  async pharmacists() {
    return this.pharmacistService.getAll();
  }

  @Roles(Role.Admin)
  @Get('/admins')
  async pharmacistsAdmins() {
    return this.pharmacistService.getAllWithAdmin();
  }

  @Roles(Role.Admin)
  @Get(':id')
  async getOne(@Param('id') id: number) {
    return this.pharmacistService.getOne(id);
  }

  @Roles(Role.Admin)
  @Post()
  async create(@Res() res: Response, @Body() pharmacist: PharmacistDto) {
    try {
      const pharmacistResponse =
        await this.pharmacistService.create(pharmacist);

      res.send(pharmacistResponse);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Roles(Role.Admin)
  @Patch(':id')
  async patch(
    @Res() res: Response,
    @Body() updatePharmacist: PharmacistDto,
    @Param('id') id: number,
  ) {
    try {
      const pharmacist = await this.pharmacistService.getOne(id);
      if (!pharmacist) {
        res.sendStatus(HttpStatus.NOT_FOUND).send();
      }

      const updatedPharmacist = entityDiff(pharmacist, {
        ...pharmacist,
        ...updatePharmacist,
      });
      await this.pharmacistService.patch(id, updatedPharmacist);
      res.sendStatus(HttpStatus.OK).send();
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST).send();
    }
  }

  @Roles(Role.Admin)
  @Delete(':id')
  async delete(@Res() res: Response, @Param('id') id: number) {
    try {
      await this.pharmacistService.delete(id);
      res.status(HttpStatus.OK).send('Pharmacist was deleted successfully.');
    } catch (error) {
      res.status(HttpStatus.NOT_FOUND);
    }
  }
}
