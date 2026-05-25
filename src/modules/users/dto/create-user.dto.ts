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

export class CreateUserDto {

  // Email
  @IsString()
  @IsNotEmpty({
    message: 'El email es requerido',
  })
  @IsEmail({}, {
    message: 'El email debe tener un formato válido',
  })
  @MaxLength(120, {
    message: 'El email no puede superar los 120 caracteres',
  })
  email: string;

  // Password segura
  @IsString()
  @IsNotEmpty({
    message: 'La contraseña es requerida',
  })
  @MinLength(8, {
    message: 'La contraseña debe tener al menos 8 caracteres',
  })
  @MaxLength(50, {
    message: 'La contraseña no puede superar los 50 caracteres',
  })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
    {
      message:
        'La contraseña debe contener mayúsculas, minúsculas y números',
    },
  )
  password: string;

  // Rol
  @IsUUID('4', {
    message: 'El roleId debe ser un UUID válido',
  })
  @IsOptional()
  roleId?: string;

  // Usuario activo
  @IsBoolean({
    message: 'esta_activo debe ser boolean',
  })
  @IsOptional()
  esta_activo?: boolean;

  // Perfil completo
  @IsBoolean({
    message: 'perfil_completado debe ser boolean',
  })
  @IsOptional()
  perfil_completado?: boolean;
}