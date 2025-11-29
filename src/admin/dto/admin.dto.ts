import { IsEmail, IsNumber, IsString, MinLength } from 'class-validator';

export class AdminDto {
  @IsNumber()
  pharmacistId!: number;
}
