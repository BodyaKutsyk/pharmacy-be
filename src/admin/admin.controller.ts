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
import { type Request, type Response } from 'express';
import { AdminService } from './admin.service';
import { AdminDto } from './dto/admin.dto';
import { Role } from '../common/constants/meta-keys';
import { Roles } from '../common/decorators/roles.decorator';
import { entityDiff } from '../common/utils/entityDiff';

@Controller('admins')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Roles(Role.Admin)
  @Get()
  async getAll() {
    return this.adminService.getAll();
  }

  @Roles(Role.Admin)
  @Get(':id')
  async getOne(@Param('id') id: number) {
    try {
      return this.adminService.getOne(id);
    } catch {
      throw new NotFoundException('Admin with this id does not exist');
    }
  }

  @Roles(Role.Admin)
  @Post(':id')
  async create(@Res() res: Response, @Param('id') id: number) {
    try {
      await this.adminService.create(id);
      res.status(HttpStatus.CREATED).send('Admin was added successfully');
    } catch (e) {
      res.status(HttpStatus.CONFLICT).send(e);
    }
  }

  @Roles(Role.Admin)
  @Patch(':id')
  async patch(
    @Res() res: Response,
    @Param('id') id: number,
    @Body() updateAdminDto: AdminDto,
  ) {
    try {
      const admin = await this.adminService.getOne(id);

      if (!admin) {
        res.status(HttpStatus.NOT_FOUND).send('Admin was not found');
        return;
      }
      const updatedAdmin = entityDiff(admin, updateAdminDto);

      return this.adminService.patch({ ...updatedAdmin, id });
    } catch {
      res.sendStatus(HttpStatus.BAD_REQUEST);
    }
  }

  @Roles(Role.Admin)
  @Delete(':pharmacistId')
  async delete(
    @Req() req: Request,
    @Res() res: Response,
    @Param('pharmacistId') pharmacistId: number,
  ) {
    const { user } = req;

    const admin = await this.adminService.getOne(pharmacistId);
    if (admin.pharmacistId === user?.sub) {
      throw new BadRequestException(
        'Admin can not delete or downgrade himself',
      );
    }

    try {
      await this.adminService.delete(pharmacistId);
      res.status(HttpStatus.OK).send('Admin was deleted successfully');
    } catch (e) {
      res.status(HttpStatus.NOT_FOUND).send(e);
    }
  }
}
