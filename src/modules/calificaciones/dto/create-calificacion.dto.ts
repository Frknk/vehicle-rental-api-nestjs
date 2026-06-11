import {
  IsUUID,
  IsInt,
  Min,
  Max,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateCalificacionDto {
  @IsUUID()
  alquiler_id: string;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  cliente_calificacion?: number;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  empresa_calificacion?: number;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  cliente_comentario?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  empresa_comentario?: string;
}
