import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  IsNumber,
  MinLength,
  Length,
  Matches,
  Min,
  Max,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateSucursalDto {
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all', {
    message: 'El ID de la empresa debe ser un formato válido (UUID)',
  })
  @IsOptional()
  empresa_id?: string;

  @IsString()
  @IsNotEmpty({ message: 'El nombre de la sucursal es obligatorio' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  @MaxLength(100, { message: 'El nombre no puede superar los 100 caracteres' })
  nombre: string;

  @IsString()
  @IsNotEmpty({ message: 'La dirección es obligatoria' })
  @MinLength(5, { message: 'La dirección debe tener al menos 5 caracteres' })
  @MaxLength(250, {
    message: 'La dirección no puede superar los 250 caracteres',
  })
  direccion: string;

  @IsString()
  @IsNotEmpty({ message: 'La ciudad es obligatoria' })
  @MinLength(2, { message: 'La ciudad debe tener al menos 2 caracteres' })
  @MaxLength(100, { message: 'La ciudad no puede superar los 100 caracteres' })
  ciudad: string;

  @IsString()
  @IsOptional()
  @Length(7, 20, { message: 'El teléfono debe tener entre 7 y 20 caracteres' })
  @Matches(/^[0-9+\-\s()]+$/, {
    message: 'El teléfono contiene caracteres inválidos',
  })
  telefono?: string;

  @IsEmail(
    {},
    { message: 'El correo electrónico debe tener un formato válido' },
  )
  @IsOptional()
  @MaxLength(120, { message: 'El correo no puede superar los 120 caracteres' })
  email?: string;

  @IsNumber({}, { message: 'La longitud debe ser un valor numérico' })
  @Min(-180, { message: 'La longitud no puede ser menor a -180' })
  @Max(180, { message: 'La longitud no puede ser mayor a 180' })
  @IsOptional()
  longitud?: number;

  @IsNumber({}, { message: 'La latitud debe ser un valor numérico' })
  @Min(-90, { message: 'La latitud no puede ser menor a -90' })
  @Max(90, { message: 'La latitud no puede ser mayor a 90' })
  @IsOptional()
  latitud?: number;

  @IsString()
  @IsOptional()
  @MaxLength(255, {
    message: 'La URL de la foto no puede superar los 255 caracteres',
  })
  foto_sucursal?: string;

  @IsBoolean({ message: 'El estado de la sucursal debe ser Verdadero o Falso' })
  @IsOptional()
  esta_activa?: boolean;
}
