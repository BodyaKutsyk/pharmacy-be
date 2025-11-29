import {
  IsDate,
  IsDateString,
  IsNumber,
  IsPhoneNumber,
  IsString,
  MinLength,
} from 'class-validator';

export class CustomerDto {
  @IsString()
  @MinLength(2)
  firstName!: string;

  @IsString()
  @MinLength(2)
  lastName!: string;

  @IsPhoneNumber()
  phone!: string;

  @IsDateString()
  birthDate!: string;

  @IsNumber()
  pharmacistId!: number;
}
