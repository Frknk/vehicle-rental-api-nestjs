import {
  IsUUID,
  IsString,
  IsOptional,
  IsInt,
  IsBoolean,
  MaxLength,
} from 'class-validator';

export class UpdateVehiculoFotoCatalogoDto {
  @IsUUID()
  @IsOptional()
  vehiculo_id?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  foto_url?: string;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  tipo_foto?: string;

  @IsInt()
  @IsOptional()
  orden?: number;

  @IsOptional()
  @IsBoolean()
  es_principal?: boolean;
}
