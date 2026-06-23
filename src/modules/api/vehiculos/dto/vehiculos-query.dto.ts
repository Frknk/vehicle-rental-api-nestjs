import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { VehiculoEstado } from 'src/database/enums/vehiculo-estado.enum';

export class VehiculosQueryDto extends PaginationQueryDto {
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all')
  @IsOptional()
  empresa_id?: string;

  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all')
  @IsOptional()
  sucursal_id?: string;

  @IsEnum(VehiculoEstado)
  @IsOptional()
  estado?: VehiculoEstado;
}
