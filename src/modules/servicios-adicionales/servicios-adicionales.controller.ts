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
import { ServiciosAdicionalesService } from './servicios-adicionales.service';
import { CreateServicioAdicionalDto } from './dto/create-servicio-adicional.dto';
import { UpdateServicioAdicionalDto } from './dto/update-servicio-adicional.dto';
import { ServiciosAdicionalesQueryDto } from './dto/servicios-adicionales-query.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('servicios-adicionales')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ServiciosAdicionalesController {
  constructor(private readonly service: ServiciosAdicionalesService) {}

  @Post()
  @Requiere(PermisosCodigo.Vehiculo.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateServicioAdicionalDto) {
    const data = await this.service.create(dto);
    return createSuccessResponse(
      data,
      'Servicio adicional creado',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Public()
  async findAll(@Query() query: ServiciosAdicionalesQueryDto) {
    const result = await this.service.findAll(query);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Servicios obtenidos',
    );
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.service.findOne(id);
    return createSuccessResponse(data, 'Servicio obtenido');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdateServicioAdicionalDto,
  ) {
    const data = await this.service.update(id, dto);
    return createSuccessResponse(data, 'Servicio actualizado');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Vehiculo.Delete)
  async remove(@Param('id', ParseUUIDAllPipe) id: string) {
    const result = await this.service.remove(id);
    return createSuccessResponse(null, result.message);
  }
}
