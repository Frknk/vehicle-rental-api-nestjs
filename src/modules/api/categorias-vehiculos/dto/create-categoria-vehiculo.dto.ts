import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCategoriaVehiculoDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la categoría es obligatorio' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  @MaxLength(50, { message: 'El nombre no puede superar los 50 caracteres' })
  nombre: string;

  @IsString()
  @IsOptional()
  @MaxLength(255, {
    message: 'La descripción no puede superar los 255 caracteres',
  })
  descripcion?: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    {
      message: 'El precio diario base debe ser un número numérico (ej. 10.50)',
    },
  )
  @Min(0, { message: 'El precio diario base no puede ser negativo' })
  precio_diario_base: number;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'La tarifa por kilómetro extra debe ser un número numérico' },
  )
  @Min(0, { message: 'La tarifa por kilómetro extra no puede ser negativa' })
  @IsOptional()
  tarifa_km_extra?: number;
}
