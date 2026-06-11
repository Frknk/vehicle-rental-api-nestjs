import { IsEnum, IsOptional, IsUUID, IsDateString } from 'class-validator';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { AlquilerEstado } from '../entities/alquiler.entity';

export class AlquileresQueryDto extends PaginationQueryDto {
  @IsUUID()
  @IsOptional()
  cliente_id?: string;

  @IsUUID()
  @IsOptional()
  vehiculo_id?: string;

  @IsUUID()
  @IsOptional()
  sucursal_id?: string;

  @IsEnum(AlquilerEstado)
  @IsOptional()
  estado?: AlquilerEstado;

  @IsDateString()
  @IsOptional()
  fecha_desde?: string;

  @IsDateString()
  @IsOptional()
  fecha_hasta?: string;
}
