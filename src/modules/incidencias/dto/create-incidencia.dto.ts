import { IsUUID, IsString, IsOptional, MaxLength, IsIn } from 'class-validator';

export class CreateIncidenciaDto {
  @IsUUID()
  alquiler_id: string;

  @IsString()
  @IsIn(['FALTA_ACCESORIO', 'RUIDO', 'AVERIA', 'ACCIDENTE', 'CONSULTA'])
  tipo: string;

  @IsString()
  @MaxLength(500)
  comentario: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  foto_url?: string;

  @IsString()
  @IsOptional()
  @IsIn(['BAJA', 'MEDIA', 'ALTA'])
  prioridad?: string;
}
