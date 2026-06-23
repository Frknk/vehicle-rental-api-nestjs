import {
  IsUUID,
  IsInt,
  Min,
  IsOptional,
  IsString,
  MaxLength,
  IsBoolean,
} from 'class-validator';

export class UpdateDevolucionDto {
  @IsUUID()
  @IsOptional()
  alquiler_id?: string;

  @IsUUID()
  @IsOptional()
  empleado_id?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  kilometraje_final?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  combustible_final_pct?: number;

  @IsOptional()
  @IsBoolean()
  limpio?: boolean;

  @IsOptional()
  @IsBoolean()
  sin_danos_visibles?: boolean;

  @IsOptional()
  @IsBoolean()
  llanta_repuesto?: boolean;

  @IsOptional()
  @IsBoolean()
  gata?: boolean;

  @IsOptional()
  @IsBoolean()
  llave_ruedas?: boolean;

  @IsOptional()
  @IsBoolean()
  triangulo_seguridad?: boolean;

  @IsOptional()
  @IsBoolean()
  extintor?: boolean;

  @IsOptional()
  @IsBoolean()
  botiquin?: boolean;

  @IsOptional()
  @IsBoolean()
  danos_detectados?: boolean;

  @IsOptional()
  @IsBoolean()
  combustible_menor_detectado?: boolean;

  @IsOptional()
  @IsBoolean()
  requiere_limpieza?: boolean;

  @IsString()
  @IsOptional()
  @MaxLength(700)
  observaciones?: string;
}
