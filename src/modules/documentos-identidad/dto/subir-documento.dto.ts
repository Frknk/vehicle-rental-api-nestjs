import { IsIn, IsString, IsOptional, IsUUID } from 'class-validator';
import { TIPOS_DOCUMENTO } from '../entities/documento-identidad.entity';

export class SubirDocumentoDto {
  @IsString()
  @IsIn(TIPOS_DOCUMENTO, {
    message: 'El tipo debe ser DNI_FRONTAL o DNI_REVERSO',
  })
  tipo_documento: string;

  @IsString()
  archivo_url: string;
}
