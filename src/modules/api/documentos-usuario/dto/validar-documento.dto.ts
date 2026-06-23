import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { ESTADOS_VALIDACION } from 'src/database/entities/documento-usuario.entity';

export class ValidarDocumentoDto {
  @IsString()
  @IsIn(ESTADOS_VALIDACION, {
    message: 'Estado debe ser APROBADO, RECHAZADO u OBSERVADO',
  })
  estado_validacion: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  observaciones?: string;
}
