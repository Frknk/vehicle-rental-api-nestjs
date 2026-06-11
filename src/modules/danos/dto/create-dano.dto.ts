import {
  IsUUID,
  IsString,
  IsNumber,
  IsOptional,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateDanoDto {
  @IsUUID()
  alquiler_id: string;

  @IsString()
  @MaxLength(500)
  descripcion: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  costo: number;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  foto_url?: string;
}
