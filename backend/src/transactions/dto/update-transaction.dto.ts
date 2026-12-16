import { TransactionType } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { trimString } from '../../common/utils/transforms';

export class UpdateTransactionDto {
  @Transform(trimString)
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'A descrição não pode ser vazia.' })
  @MaxLength(160)
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive({ message: 'O valor deve ser maior que zero.' })
  amount?: number;

  @IsOptional()
  @IsUUID('4', { message: 'Categoria inválida.' })
  categoryId?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Data inválida.' })
  date?: string;

  @IsOptional()
  @IsEnum(TransactionType, { message: 'Tipo deve ser INCOME ou EXPENSE.' })
  type?: TransactionType;
}
