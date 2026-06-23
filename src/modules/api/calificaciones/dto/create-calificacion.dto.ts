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

  @IsUUID()
  cliente_id: string;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  puntuacion_cliente?: number;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  puntuacion_empresa?: number;

  @IsString()
  @IsOptional()
  @MaxLength(700)
  comentario_cliente?: string;

  @IsString()
  @IsOptional()
  @MaxLength(700)
  comentario_empresa?: string;
}
