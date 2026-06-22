import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { PenalidadesService } from './penalidades.service';
import { CreateConfiguracionPenalidadDto } from './dto/create-configuracion-penalidad.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/permisos/constants/permisos.constants';

@Controller()
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PenalidadesController {
  constructor(private readonly service: PenalidadesService) {}

  @Get('penalidades/alquiler/:alquilerId')
  @Requiere(PermisosCodigo.Vehiculo.View)
  async findByAlquiler(
    @Param('alquilerId', ParseUUIDAllPipe) alquilerId: string,
  ) {
    const data = await this.service.findByAlquiler(alquilerId);
    return createSuccessResponse(data, 'Penalidades obtenidas');
  }

  @Patch('penalidades/:id/condonar')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async condonar(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.service.condonar(id);
    return createSuccessResponse(data, 'Penalidad condonada');
  }

  @Get('configuracion-penalidades')
  @Requiere(PermisosCodigo.Vehiculo.View)
  async getConfiguraciones() {
    const data = await this.service.getConfiguraciones();
    return createSuccessResponse(data, 'Configuraciones obtenidas');
  }

  @Post('configuracion-penalidades')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async crearConfiguracion(@Body() dto: CreateConfiguracionPenalidadDto) {
    const data = await this.service.crearConfiguracion(dto);
    return createSuccessResponse(data, 'Configuración creada');
  }

  @Patch('configuracion-penalidades/:id')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async actualizarConfiguracion(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: Partial<CreateConfiguracionPenalidadDto>,
  ) {
    const data = await this.service.actualizarConfiguracion(id, dto);
    return createSuccessResponse(data, 'Configuración actualizada');
  }

  @Delete('configuracion-penalidades/:id')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async eliminarConfiguracion(@Param('id', ParseUUIDAllPipe) id: string) {
    await this.service.eliminarConfiguracion(id);
    return createSuccessResponse(null, 'Configuración eliminada');
  }
}
