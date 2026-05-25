import { IsEmail, IsOptional, IsString } from "class-validator";

export class UpdateEmpresaDto {

  @IsString()
  @IsOptional()
  ruc?: string;

  @IsString()
  @IsOptional()
  nombre?: string;

  @IsString()
  @IsOptional()
  direccion?: string;

  @IsString()
  @IsOptional()
  telefono?: string;

  @IsEmail({}, { message: 'El email debe tener un formato válido' })
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  logo?: string;
}
