import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { LiquidacionesService } from './liquidaciones.service';
import { CreateLiquidacionDto } from './dto/create-liquidacion.dto';
import { UpdateLiquidacionDto } from './dto/update-liquidacion.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('liquidaciones')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class LiquidacionesController {
  constructor(private readonly service: LiquidacionesService) {}

  @Post()
  @Requiere(PermisosCodigo.Vehiculo.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateLiquidacionDto) {
    const data = await this.service.create(dto);
    return createSuccessResponse(
      data,
      'Liquidación registrada',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Public()
  async findAll(
    @Query()
    query: {
      page?: number;
      limit?: number;
      alquiler_id?: string;
      reserva_id?: string;
    },
  ) {
    const result = await this.service.findAll(query);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Liquidaciones obtenidas',
    );
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.service.findOne(id);
    return createSuccessResponse(data, 'Liquidación obtenida');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdateLiquidacionDto,
  ) {
    const data = await this.service.update(id, dto);
    return createSuccessResponse(data, 'Liquidación actualizada');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Vehiculo.Delete)
  async remove(@Param('id', ParseUUIDAllPipe) id: string) {
    const result = await this.service.remove(id);
    return createSuccessResponse(null, result.message);
  }
}
