import { IsOptional, IsString, IsIn } from 'class-validator';

export class UpdateIncidenciaDto {
  @IsString()
  @IsOptional()
  @IsIn(['REGISTRADA', 'EN_REVISION', 'RESUELTA', 'CANCELADA'])
  estado?: string;

  @IsString()
  @IsOptional()
  descripcion?: string;
}
