import {
  IsOptional,
  IsString,
  IsInt,
  Min,
  IsUUID,
  IsArray,
  ValidateNested,
  MaxLength,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';

class InspeccionEntregaDto {
  @IsInt()
  @Min(0)
  kilometraje: number;

  @IsString()
  nivel_combustible: string;

  @IsOptional()
  tiene_llanta_repuesto?: boolean;

  @IsOptional()
  tiene_gata_herramientas?: boolean;

  @IsOptional()
  tiene_triangulo_seguridad?: boolean;

  @IsString()
  @IsOptional()
  estado_carroceria?: string;

  @IsString()
  @IsOptional()
  estado_interior?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  observaciones?: string;
}

export class EntregarAlquilerDto {
  @ValidateNested()
  @Type(() => InspeccionEntregaDto)
  inspeccion: InspeccionEntregaDto;

  @IsUUID()
  @IsOptional()
  pago_id?: string;
}

class InspeccionDevolucionDto {
  @IsInt()
  @Min(0)
  kilometraje: number;

  @IsString()
  nivel_combustible: string;

  @IsOptional()
  tiene_llanta_repuesto?: boolean;

  @IsOptional()
  tiene_gata_herramientas?: boolean;

  @IsOptional()
  tiene_triangulo_seguridad?: boolean;

  @IsString()
  @IsOptional()
  estado_carroceria?: string;

  @IsString()
  @IsOptional()
  estado_interior?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  observaciones?: string;
}

class DanoReportDto {
  @IsString()
  @MaxLength(500)
  descripcion: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  costo: number;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  foto_url?: string;
}

export class DevolverAlquilerDto {
  @ValidateNested()
  @Type(() => InspeccionDevolucionDto)
  inspeccion: InspeccionDevolucionDto;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => DanoReportDto)
  danos?: DanoReportDto[];
}

export class AnularAlquilerDto {
  @IsString()
  @IsOptional()
  @MaxLength(500)
  motivo?: string;
}
