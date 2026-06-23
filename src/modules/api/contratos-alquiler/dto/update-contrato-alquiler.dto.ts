import {
  IsUUID,
  IsOptional,
  IsString,
  MaxLength,
  IsBoolean,
} from 'class-validator';

export class UpdateContratoAlquilerDto {
  @IsUUID()
  @IsOptional()
  alquiler_id?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  nombre_archivo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  mime_type?: string;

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
