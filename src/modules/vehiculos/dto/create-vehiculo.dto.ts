import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Transform } from 'class-transformer';
import { VehiculoEstado } from '../enum/vehiculo-estado.enum';
import { TransmisionVehiculo } from '../enum/transmision-vehiculo.enum';
import { CombustibleVehiculo } from '../enum/combustible-vehiculo.enum';

export class CreateVehiculoDto {
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all')
  @IsNotEmpty()
  categoria_id: string;

  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all')
  @IsNotEmpty()
  sucursal_actual_id: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(15)
  placa: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  marca: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  modelo: string;

  @Type(() => Number)
  @IsInt()
  @Min(1990)
  @Max(new Date().getFullYear() + 1)
  anio: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  color: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  kilometraje?: number;

  @IsEnum(TransmisionVehiculo)
  transmision: TransmisionVehiculo;

  @IsEnum(CombustibleVehiculo)
  combustible: CombustibleVehiculo;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  capacidad_pasajeros?: number;

  @Type(() => Number)
  @IsInt()
  @Min(2)
  @IsOptional()
  numero_puertas?: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  precio_diario_personalizado?: number;

  @IsEnum(VehiculoEstado)
  @IsOptional()
  estado?: VehiculoEstado;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  foto_url?: string;
}
