import { IsUUID, IsString, IsOptional, MaxLength, IsIn } from 'class-validator';

export class CreateIncidenciaDto {
  @IsUUID()
  alquiler_id: string;

  @IsString()
  @IsIn(['GOLPE', 'ACCIDENTE', 'PROBLEMA_MECANICO', 'ROBO', 'MULTA', 'OTRO'])
  tipo: string;

  @IsString()
  @MaxLength(700)
  descripcion: string;

  @IsString()
  @IsOptional()
  @IsIn(['BAJA', 'MEDIA', 'ALTA', 'CRITICA'])
  prioridad?: string;
}
