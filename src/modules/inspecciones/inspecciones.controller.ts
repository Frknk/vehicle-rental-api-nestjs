import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { InspeccionesService } from './inspecciones.service';
import { CreateInspeccionDto } from './dto/create-inspeccion.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('inspecciones')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class InspeccionesController {
  constructor(private readonly service: InspeccionesService) {}

  @Post()
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async create(
    @Body() dto: CreateInspeccionDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.create(dto, user);
    return createSuccessResponse(data, 'Inspección registrada');
  }

  @Get('alquiler/:alquilerId')
  @Requiere(PermisosCodigo.Vehiculo.View)
  async findByAlquiler(
    @Param('alquilerId', ParseUUIDAllPipe) alquilerId: string,
  ) {
    const data = await this.service.findByAlquiler(alquilerId);
    return createSuccessResponse(data, 'Inspecciones obtenidas');
  }
}
