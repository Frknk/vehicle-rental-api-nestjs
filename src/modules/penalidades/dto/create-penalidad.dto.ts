import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  IsOptional,
  MaxLength,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePenalidadDto {
  @IsUUID()
  alquiler_id: string;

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

  @IsOptional()
  @MaxLength(20)
  estado?: string;
}
