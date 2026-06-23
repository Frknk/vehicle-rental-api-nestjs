import {
  IsUUID,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsBoolean,
  MaxLength,
} from 'class-validator';

export class CreateVehiculoFotoCatalogoDto {
  @IsUUID()
  vehiculo_id: string;

  @IsString()
  @IsNotEmpty({ message: 'La URL de la foto es obligatoria' })
  @MaxLength(500)
  foto_url: string;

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
