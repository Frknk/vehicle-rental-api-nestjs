import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {

  @IsString()
  @IsNotEmpty({
    message: 'El email es obligatorio',
  })
  @IsEmail({}, {
    message: 'Debe ingresar un email válido',
  })
  @MaxLength(120, {
    message: 'El email no puede superar los 120 caracteres',
  })
  email: string;

  @IsString()
  @IsNotEmpty({
    message: 'La contraseña es obligatoria',
  })
  @MinLength(8, {
    message: 'La contraseña debe tener mínimo 8 caracteres',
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
}