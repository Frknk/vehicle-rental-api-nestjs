import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

export class UpdateUserDto {

  @IsEmail({}, { message: 'El email debe tener un formato válido' })
  @IsOptional()
  email?: string;

  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @IsOptional()
  password?: string;

  @IsString()
  @IsOptional()
  roleId?: string;
}
