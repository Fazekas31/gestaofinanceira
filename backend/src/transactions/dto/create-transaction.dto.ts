import { TransactionType } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
} from 'class-validator';
import { trimString } from '../../common/utils/transforms';

const MAX_TRANSACTION_AMOUNT = 9999999999.99;

export class CreateTransactionDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'A descrição é obrigatória.' })
  @MaxLength(160)
  description!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive({ message: 'O valor deve ser maior que zero.' })
  @Max(MAX_TRANSACTION_AMOUNT, {
    message: 'O valor excede o limite suportado.',
  })
  amount!: number;

  @IsUUID('4', { message: 'Categoria inválida.' })
  categoryId!: string;

  @IsDateString({ strict: true }, { message: 'Data inválida.' })
  date!: string;

  @IsEnum(TransactionType, { message: 'Tipo deve ser INCOME ou EXPENSE.' })
  type!: TransactionType;
}
