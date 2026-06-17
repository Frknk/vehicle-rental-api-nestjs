import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  MaxLength,
  MinLength,
  IsIn,
  IsUrl,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { IsAdult } from 'src/common/validators/is-adult.validator';
import { IsPeruvianDateOnly } from 'src/common/validators/is-peruvian-date-only.validator';
import { transformPeruvianDateOnly } from 'src/common/helpers/date-utils';

export class CreatePerfilDto {
  @IsUUID('4', {
    message: 'El usuario_id debe ser un UUID válido',
  })
  @IsNotEmpty({
    message: 'El usuario_id es requerido',
  })
  usuario_id: string;

  @IsUUID('4', {
    message: 'El empresa_id debe ser un UUID válido',
  })
  @IsOptional()
  empresa_id?: string;

  // Nombres
  @IsString()
  @IsOptional()
  @MinLength(2, {
    message: 'Los nombres deben tener mínimo 2 caracteres',
  })
  @MaxLength(100, {
    message: 'Los nombres no pueden superar los 100 caracteres',
  })
  nombres?: string;

  // Apellido Paterno
  @IsString()
  @IsOptional()
  @MinLength(2, {
    message: 'El apellido paterno debe tener mínimo 2 caracteres',
  })
  @MaxLength(100, {
    message: 'El apellido paterno no puede superar los 100 caracteres',
  })
  apellido_paterno?: string;

  // Apellido Materno
  @IsString()
  @IsOptional()
  @MinLength(2, {
    message: 'El apellido materno debe tener mínimo 2 caracteres',
  })
  @MaxLength(100, {
    message: 'El apellido materno no puede superar los 100 caracteres',
  })
  apellido_materno?: string;

  // DNI Perú
  @IsString()
  @IsOptional()
  @Length(8, 8, {
    message: 'El DNI debe tener exactamente 8 dígitos',
  })
  @Matches(/^[0-9]+$/, {
    message: 'El DNI solo debe contener números',
  })
  dni?: string;

  // Teléfono
  @IsString()
  @IsOptional()
  @Length(7, 20, {
    message: 'El teléfono debe tener entre 7 y 20 caracteres',
  })
  @Matches(/^[0-9+\-\s()]+$/, {
    message: 'El teléfono contiene caracteres inválidos',
  })
  telefono?: string;

  // Fecha nacimiento
  @IsPeruvianDateOnly({
    message: 'La fecha de nacimiento debe tener formato DD-MM-YYYY',
  })
  @IsAdult({
    message: 'Debe ser mayor de 18 años',
  })
  @IsOptional()
  @Transform(({ value, obj }) =>
    transformPeruvianDateOnly({ value, obj, key: 'fecha_nacimiento' }),
  )
  fecha_nacimiento?: Date;

  // Género controlado
  @IsString()
  @IsOptional()
  @IsIn(['MASCULINO', 'FEMENINO', 'OTRO'], {
    message: 'El género debe ser MASCULINO, FEMENINO u OTRO',
  })
  genero?: string;

  // Dirección
  @IsString()
  @IsOptional()
  @MinLength(5, {
    message: 'La dirección debe tener mínimo 5 caracteres',
  })
  @MaxLength(250, {
    message: 'La dirección no puede superar los 250 caracteres',
  })
  direccion?: string;

  // URL foto
  @IsUrl(
    {},
    {
      message: 'La foto debe ser una URL válida',
    },
  )
  @IsOptional()
  foto_url?: string;
}
