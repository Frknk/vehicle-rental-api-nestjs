import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class UpdatePermisoDto {
  @IsString()
  @IsOptional()
  @MaxLength(80, { message: 'El código no puede superar los 80 caracteres' })
  codigo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(30, { message: 'La acción no puede superar los 30 caracteres' })
  accion?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255, {
    message: 'La descripción no puede superar los 255 caracteres',
  })
  descripcion?: string;

  @IsUUID('all', { message: 'El módulo_id debe ser un UUID válido' })
  @IsOptional()
  modulo_id?: string;
}
