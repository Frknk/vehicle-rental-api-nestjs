import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateEmpresaDto {

  @IsString()
  @IsNotEmpty({ message: 'El RUC es requerido' })
  ruc: string;

  @IsString()
  @IsNotEmpty({ message: 'El nombre es requerido' })
  nombre: string;

  @IsString()
  @IsNotEmpty({ message: 'La dirección es requerida' })
  direccion: string;

  @IsString()
  @IsNotEmpty({ message: 'El teléfono es requerido' })
  telefono: string;

  @IsEmail({}, { message: 'El email debe tener un formato válido' })
  @IsNotEmpty({ message: 'El email es requerido' })
  email: string;

  @IsString()
  @IsOptional()
  logo?: string;
}
