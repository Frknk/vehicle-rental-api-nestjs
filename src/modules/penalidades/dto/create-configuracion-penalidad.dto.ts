import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateConfiguracionPenalidadDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  tipo_penalidad: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  concepto: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  monto: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  unidad_medida: string;

  @IsOptional()
  activo?: boolean;
}
