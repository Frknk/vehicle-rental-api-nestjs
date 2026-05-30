import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty({ message: 'El correo electrónico es obligatorio' })
  @IsEmail(
    {},
    { message: 'El correo electrónico debe tener un formato válido' },
  )
  @MaxLength(120, {
    message: 'El correo electrónico no puede superar los 120 caracteres',
  })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(50, {
    message: 'La contraseña no puede superar los 50 caracteres',
  })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
    message:
      'La contraseña debe contener al menos una mayúscula, una minúscula y un número',
  })
  password: string;

  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all', { message: 'El ID del rol debe ser un formato válido (UUID)' })
  @IsOptional()
  roleId?: string;

  @IsBoolean({ message: 'El estado activo debe ser Verdadero o Falso' })
  @IsOptional()
  esta_activo?: boolean;

  @IsBoolean({
    message: 'El estado de perfil completado debe ser Verdadero o Falso',
  })
  @IsOptional()
  perfil_completado?: boolean;

  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all', {
    message: 'El ID de la empresa debe ser un formato válido (UUID)',
  })
  @IsOptional()
  empresa_id?: string;

  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all', {
    message: 'El ID de la sucursal debe ser un formato válido (UUID)',
  })
  @IsOptional()
  sucursal_id?: string;
}
