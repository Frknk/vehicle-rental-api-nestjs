import { IsOptional, IsString, IsIn } from 'class-validator';

export class UpdateIncidenciaDto {
  @IsString()
  @IsOptional()
  @IsIn(['PENDIENTE', 'PROCESO', 'RESUELTO'])
  estado?: string;

  @IsString()
  @IsOptional()
  comentario?: string;
}
