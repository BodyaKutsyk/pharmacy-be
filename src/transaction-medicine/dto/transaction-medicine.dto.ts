import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class TransactionMedicineItemDto {
  @IsNumber()
  medicineId!: number;

  @IsNumber()
  quantity!: number;

  @IsString()
  @IsNotEmpty()
  unitPrice!: string;
}

export class TransactionMedicineDto {
  @IsUUID()
  transactionId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TransactionMedicineItemDto)
  medicines: TransactionMedicineItemDto[];
}
