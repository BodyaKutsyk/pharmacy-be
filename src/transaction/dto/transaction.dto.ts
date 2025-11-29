import {
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
} from 'class-validator';

export class TransactionDto {
  @IsString()
  @IsNotEmpty()
  totalValue: string;

  @IsOptional()
  @IsPhoneNumber('UA')
  phone?: string;
}
