import {
  IsUUID,
  IsOptional,
  IsString,
  IsInt,
  MaxLength,
} from 'class-validator';

export class UpdateIncidenciaFotoDto {
  @IsUUID()
  @IsOptional()
  incidencia_id?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  nombre_archivo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  mime_type?: string;

  @IsInt()
  @IsOptional()
  orden?: number;
}
