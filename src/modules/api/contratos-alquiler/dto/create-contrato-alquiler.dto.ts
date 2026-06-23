import {
  IsUUID,
  IsOptional,
  IsString,
  MaxLength,
  IsBoolean,
} from 'class-validator';

export class CreateContratoAlquilerDto {
  @IsUUID()
  alquiler_id: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  nombre_archivo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  mime_type?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  url_archivo?: string;

  @IsOptional()
  @IsBoolean()
  acepta_terminos?: boolean;

  @IsOptional()
  @IsBoolean()
  acepta_politica_danos?: boolean;

  @IsOptional()
  @IsBoolean()
  acepta_contrato?: boolean;
}
