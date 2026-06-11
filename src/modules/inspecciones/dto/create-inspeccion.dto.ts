import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsOptional,
  Min,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInspeccionDto {
  @IsUUID()
  alquiler_id: string;

  @IsString()
  @IsNotEmpty()
  tipo_inspeccion: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  kilometraje: number;

  @IsString()
  @IsNotEmpty()
  nivel_combustible: string;

  @IsOptional()
  tiene_llanta_repuesto?: boolean;

  @IsOptional()
  tiene_gata_herramientas?: boolean;

  @IsOptional()
  tiene_triangulo_seguridad?: boolean;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  estado_carroceria?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  estado_interior?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  observaciones?: string;

  @IsString()
  @IsOptional()
  fotos_json_urls?: string;
}
