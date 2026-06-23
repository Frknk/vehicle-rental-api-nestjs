import { IsOptional } from 'class-validator';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

export class ServiciosAdicionalesQueryDto extends PaginationQueryDto {
  @IsOptional()
  esta_activo?: boolean;
}
