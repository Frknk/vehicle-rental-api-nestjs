import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateModuloDto {
  @IsString()
  @IsOptional()
  @MaxLength(50, { message: 'El código no puede superar los 50 caracteres' })
  codigo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'El nombre no puede superar los 100 caracteres' })
  nombre?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255, {
    message: 'La descripción no puede superar los 255 caracteres',
  })
  descripcion?: string;
}
