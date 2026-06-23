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
  Matches,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Transform } from 'class-transformer';
import { VehiculoEstado } from 'src/database/enums/vehiculo-estado.enum';
import { TransmisionVehiculo } from 'src/database/enums/transmision-vehiculo.enum';
import { CombustibleVehiculo } from 'src/database/enums/combustible-vehiculo.enum';

export class CreateVehiculoDto {
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all', { message: 'El ID de la categoría debe ser un UUID válido' })
  @IsNotEmpty({ message: 'La categoría del vehículo es obligatoria' })
  categoria_id: string;

  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all', { message: 'El ID de la sucursal debe ser un UUID válido' })
  @IsNotEmpty({ message: 'La sucursal actual es obligatoria' })
  sucursal_actual_id: string;

  @IsString()
  @IsNotEmpty({ message: 'La placa es obligatoria' })
  @MaxLength(15, { message: 'La placa no puede superar los 15 caracteres' })
  @Matches(/^[A-Za-z0-9-]+$/, {
    message: 'La placa solo debe contener letras, números y guiones',
  })
  placa: string;

  @IsString()
  @IsNotEmpty({ message: 'La marca es obligatoria' })
  @MinLength(2, { message: 'La marca debe tener al menos 2 caracteres' })
  @MaxLength(50, { message: 'La marca no puede superar los 50 caracteres' })
  marca: string;

  @IsString()
  @IsNotEmpty({ message: 'El modelo es obligatorio' })
  @MinLength(2, { message: 'El modelo debe tener al menos 2 caracteres' })
  @MaxLength(50, { message: 'El modelo no puede superar los 50 caracteres' })
  modelo: string;

  @Type(() => Number)
  @IsInt({ message: 'El año debe ser un número entero' })
  @Min(1900, { message: 'El año no puede ser menor a 1900' })
  @Max(new Date().getFullYear() + 1, {
    message: `El año no puede ser mayor a ${new Date().getFullYear() + 1}`,
  })
  anio: number;

  @IsString()
  @IsNotEmpty({ message: 'El color es obligatorio' })
  @MaxLength(30, { message: 'El color no puede superar los 30 caracteres' })
  color: string;

  @Type(() => Number)
  @IsInt({ message: 'El kilometraje debe ser un número entero' })
  @Min(0, { message: 'El kilometraje no puede ser negativo' })
  @IsOptional()
  kilometraje?: number;

  @IsEnum(TransmisionVehiculo, {
    message: 'La transmisión debe ser MANUAL o AUTOMATICA',
  })
  transmision: TransmisionVehiculo;

  @IsEnum(CombustibleVehiculo, {
    message:
      'El tipo de combustible debe ser GASOLINA, DIESEL, ELECTRICO, HIBRIDO o GLP/GNV',
  })
  combustible: CombustibleVehiculo;

  @Type(() => Number)
  @IsInt({ message: 'La capacidad de pasajeros debe ser un número entero' })
  @Min(1, {
    message: 'El vehículo debe tener capacidad para al menos 1 pasajero',
  })
  @Max(100, { message: 'La capacidad de pasajeros no puede superar 100' })
  @IsOptional()
  capacidad_pasajeros?: number;

  @Type(() => Number)
  @IsInt({ message: 'El número de puertas debe ser un número entero' })
  @Min(0, { message: 'El número de puertas no puede ser negativo' })
  @Max(10, { message: 'El número de puertas no puede superar 10' })
  @IsOptional()
  numero_puertas?: number;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El precio diario debe ser un número con máximo 2 decimales' },
  )
  @Min(0, { message: 'El precio diario no puede ser negativo' })
  @IsOptional()
  precio_diario_personalizado?: number;

  @IsEnum(VehiculoEstado, {
    message:
      'El estado debe ser DISPONIBLE, ALQUILADO, MANTENIMIENTO o INACTIVO',
  })
  @IsOptional()
  estado?: VehiculoEstado;

  @IsString()
  @IsOptional()
  @MaxLength(255, {
    message: 'La URL de la foto no puede superar los 255 caracteres',
  })
  foto_url?: string;
}
