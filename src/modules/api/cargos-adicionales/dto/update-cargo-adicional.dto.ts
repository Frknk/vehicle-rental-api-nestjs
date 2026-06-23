import {
  IsUUID,
  IsString,
  IsOptional,
  IsNumber,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateCargoAdicionalDto {
  @IsUUID()
  @IsOptional()
  alquiler_id?: string;

  @IsUUID()
  @IsOptional()
  devolucion_id?: string;

  @IsString()
  @IsOptional()
  @MaxLength(40)
  tipo_cargo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(700)
  descripcion?: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  cantidad?: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  precio_unitario?: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  monto?: number;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  estado?: string;
}
