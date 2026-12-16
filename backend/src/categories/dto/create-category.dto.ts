import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { trimString } from '../../common/utils/transforms';

export class CreateCategoryDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'O nome da categoria é obrigatório.' })
  @MaxLength(80)
  name!: string;

  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}
