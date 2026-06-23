import {
  IsUUID,
  IsOptional,
  IsString,
  IsBoolean,
  MaxLength,
} from 'class-validator';

export class UpdateVehiculoEstadoOperativoDto {
  @IsUUID()
  @IsOptional()
  vehiculo_id?: string;

  @IsOptional()
  @IsBoolean()
  limpio?: boolean;

  @IsOptional()
  @IsBoolean()
  desinfectado?: boolean;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  tanque_combustible?: string;

  @IsOptional()
  @IsBoolean()
  soat_vigente?: boolean;

  @IsOptional()
  @IsBoolean()
  revision_tecnica_vigente?: boolean;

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
}
