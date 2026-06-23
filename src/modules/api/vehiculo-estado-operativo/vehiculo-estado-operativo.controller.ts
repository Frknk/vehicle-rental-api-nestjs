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
import { VehiculoEstadoOperativoService } from './vehiculo-estado-operativo.service';
import { CreateVehiculoEstadoOperativoDto } from './dto/create-vehiculo-estado-operativo.dto';
import { UpdateVehiculoEstadoOperativoDto } from './dto/update-vehiculo-estado-operativo.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('vehiculo-estado-operativo')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class VehiculoEstadoOperativoController {
  constructor(private readonly service: VehiculoEstadoOperativoService) {}

  @Post()
  @Requiere(PermisosCodigo.Vehiculo.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateVehiculoEstadoOperativoDto) {
    const data = await this.service.create(dto);
    return createSuccessResponse(
      data,
      'Estado operativo registrado',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Public()
  async findAll(@Query() query: { page?: number; limit?: number }) {
    const result = await this.service.findAll(query);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Estados operativos obtenidos',
    );
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.service.findOne(id);
    return createSuccessResponse(data, 'Estado operativo obtenido');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdateVehiculoEstadoOperativoDto,
  ) {
    const data = await this.service.update(id, dto);
    return createSuccessResponse(data, 'Estado operativo actualizado');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Vehiculo.Delete)
  async remove(@Param('id', ParseUUIDAllPipe) id: string) {
    const result = await this.service.remove(id);
    return createSuccessResponse(null, result.message);
  }
}
