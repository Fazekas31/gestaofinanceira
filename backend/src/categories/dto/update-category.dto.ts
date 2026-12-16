import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { trimString } from '../../common/utils/transforms';

export class UpdateCategoryDto {
  @Transform(trimString)
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'O nome da categoria não pode ser vazio.' })
  @MaxLength(80)
  name?: string;

  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}
