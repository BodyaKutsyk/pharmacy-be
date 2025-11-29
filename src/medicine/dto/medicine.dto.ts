import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { medicineDosageUnit } from '../../common/constants/db';

export class MedicineDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsString()
  @MinLength(2)
  country!: string;

  @IsNumber()
  quantity!: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  expiryDate: string;

  @IsOptional()
  @IsBoolean()
  requiresPrescription: boolean;

  @IsOptional()
  @IsNumber()
  dosageValue: number;

  @IsOptional()
  @IsString()
  dosageUnit: string;

  @IsNumber()
  price!: number;
}
