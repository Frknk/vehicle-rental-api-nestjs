import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateSucursalDto {
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all', { message: 'empresa_id debe ser un UUID válido' })
  @IsOptional()
  empresa_id?: string;

  @IsString()
  @IsNotEmpty({ message: 'El nombre es requerido' })
  @MaxLength(100)
  nombre: string;

  @IsString()
  @IsNotEmpty({ message: 'La dirección es requerida' })
  @MaxLength(250)
  direccion: string;

  @IsString()
  @IsNotEmpty({ message: 'La ciudad es requerida' })
  @MaxLength(100)
  ciudad: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  telefono?: string;

  @IsEmail({}, { message: 'Email inválido' })
  @IsOptional()
  @MaxLength(120)
  email?: string;

  @IsBoolean()
  @IsOptional()
  esta_activa?: boolean;
}
