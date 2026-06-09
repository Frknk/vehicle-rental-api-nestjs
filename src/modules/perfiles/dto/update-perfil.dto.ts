import {
  IsDateString,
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
import { IsAdult } from 'src/common/validators/is-adult.validator';

export class UpdatePerfilDto {
  @IsUUID('4', {
    message: 'El empresa_id debe ser un UUID válido',
  })
  @IsOptional()
  empresa_id?: string;

  @IsString()
  @IsOptional()
  @MinLength(2, {
    message: 'Los nombres deben tener mínimo 2 caracteres',
  })
  @MaxLength(100, {
    message: 'Los nombres no pueden superar los 100 caracteres',
  })
  nombres?: string;

  @IsString()
  @IsOptional()
  @MinLength(2, {
    message: 'El apellido paterno debe tener mínimo 2 caracteres',
  })
  @MaxLength(100, {
    message: 'El apellido paterno no puede superar los 100 caracteres',
  })
  apellido_paterno?: string;

  @IsString()
  @IsOptional()
  @MinLength(2, {
    message: 'El apellido materno debe tener mínimo 2 caracteres',
  })
  @MaxLength(100, {
    message: 'El apellido materno no puede superar los 100 caracteres',
  })
  apellido_materno?: string;

  @IsString()
  @IsOptional()
  @Length(8, 8, {
    message: 'El DNI debe tener exactamente 8 dígitos',
  })
  @Matches(/^[0-9]+$/, {
    message: 'El DNI solo debe contener números',
  })
  dni?: string;

  @IsString()
  @IsOptional()
  @Length(7, 20, {
    message: 'El teléfono debe tener entre 7 y 20 caracteres',
  })
  @Matches(/^[0-9+\-\s()]+$/, {
    message: 'El teléfono contiene caracteres inválidos',
  })
  telefono?: string;

  @IsDateString(
    {},
    {
      message: 'La fecha de nacimiento debe ser válida',
    },
  )
  @IsAdult({
    message: 'Debe ser mayor de 18 años',
  })
  @IsOptional()
  fecha_nacimiento?: string;

  @IsString()
  @IsOptional()
  @IsIn(['MASCULINO', 'FEMENINO', 'OTRO'], {
    message: 'El género debe ser MASCULINO, FEMENINO u OTRO',
  })
  genero?: string;

  @IsString()
  @IsOptional()
  @MinLength(5, {
    message: 'La dirección debe tener mínimo 5 caracteres',
  })
  @MaxLength(255, {
    message: 'La dirección no puede superar los 255 caracteres',
  })
  direccion?: string;

  @IsUrl(
    {},
    {
      message: 'La foto debe ser una URL válida',
    },
  )
  @IsOptional()
  foto_url?: string;

  @IsString()
  @IsOptional()
  @MinLength(2, {
    message: 'El cargo debe tener mínimo 2 caracteres',
  })
  @MaxLength(100, {
    message: 'El cargo no puede superar los 100 caracteres',
  })
  cargo?: string;
}
