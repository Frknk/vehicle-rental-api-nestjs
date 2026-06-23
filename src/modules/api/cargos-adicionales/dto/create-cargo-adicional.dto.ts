import {
  IsUUID,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCargoAdicionalDto {
  @IsUUID()
  alquiler_id: string;

  @IsUUID()
  @IsOptional()
  devolucion_id?: string;

  @IsString()
  @IsNotEmpty({ message: 'El tipo de cargo es obligatorio' })
  @MaxLength(40)
  tipo_cargo: string;

  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(700)
  descripcion: string;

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
