import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { PagosService } from './pagos.service';
import { CreatePagoDto } from './dto/create-pago.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('pagos')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PagosController {
  constructor(private readonly service: PagosService) {}

  @Post()
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async create(@Body() dto: CreatePagoDto, @CurrentUser() user: AuthUser) {
    const data = await this.service.create(dto, user);
    return createSuccessResponse(data, 'Pago registrado');
  }

  @Patch(':id/confirmar')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async confirmarPago(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.confirmarPago(id, user);
    return createSuccessResponse(data, 'Pago confirmado');
  }

  @Get('alquiler/:alquilerId')
  @Requiere(PermisosCodigo.Vehiculo.View)
  async findByAlquiler(
    @Param('alquilerId', ParseUUIDAllPipe) alquilerId: string,
  ) {
    const data = await this.service.findByAlquiler(alquilerId);
    return createSuccessResponse(data, 'Pagos obtenidos');
  }
}
