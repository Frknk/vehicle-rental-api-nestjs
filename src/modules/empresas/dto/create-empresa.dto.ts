import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateEmpresaDto {
  // RUC Perú: 11 dígitos
  @IsString()
  @IsNotEmpty({
    message: 'El RUC es requerido',
  })
  @Length(11, 11, {
    message: 'El RUC debe tener exactamente 11 dígitos',
  })
  @Matches(/^[0-9]+$/, {
    message: 'El RUC solo debe contener números',
  })
  ruc: string;

  // Razón social
  @IsString()
  @IsNotEmpty({
    message: 'El nombre es requerido',
  })
  @MinLength(3, {
    message: 'El nombre debe tener al menos 3 caracteres',
  })
  @MaxLength(150, {
    message: 'El nombre no puede superar los 150 caracteres',
  })
  nombre: string;

  // Dirección fiscal
  @IsString()
  @IsNotEmpty({
    message: 'La dirección es requerida',
  })
  @MinLength(5, {
    message: 'La dirección debe tener al menos 5 caracteres',
  })
  @MaxLength(250, {
    message: 'La dirección no puede superar los 250 caracteres',
  })
  direccion: string;

  // Teléfono empresa
  @IsString()
  @IsNotEmpty({
    message: 'El teléfono es requerido',
  })
  @Length(7, 20, {
    message: 'El teléfono debe tener entre 7 y 20 caracteres',
  })
  @Matches(/^[0-9+\-\s()]+$/, {
    message: 'El teléfono contiene caracteres inválidos',
  })
  telefono: string;

  // Correo corporativo
  @IsEmail(
    {},
    {
      message: 'El email debe tener un formato válido',
    },
  )
  @IsNotEmpty({
    message: 'El email es requerido',
  })
  @MaxLength(120, {
    message: 'El email no puede superar los 120 caracteres',
  })
  email: string;

  // Logo opcional
  @IsString()
  @IsOptional()
  @MaxLength(255, {
    message: 'La URL del logo no puede superar los 255 caracteres',
  })
  logo?: string;

  // Estado activo opcional
  @IsBoolean({
    message: 'esta_activa debe ser un valor booleano',
  })
  @IsOptional()
  esta_activa?: boolean;
}
