import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ClientesBloqueadosService } from './clientes-bloqueados.service';
import { CreateClienteBloqueadoDto } from './dto/create-cliente-bloqueado.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';

@Controller('clientes-bloqueados')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ClientesBloqueadosController {
  constructor(private readonly service: ClientesBloqueadosService) {}

  @Post()
  @Requiere(PermisosCodigo.User.Create)
  async create(@Body() dto: CreateClienteBloqueadoDto) {
    const data = await this.service.create(dto);
    return createSuccessResponse(data, 'Cliente bloqueado');
  }

  @Get()
  @Requiere(PermisosCodigo.User.View)
  async findAll() {
    const data = await this.service.findAll();
    return createSuccessResponse(data, 'Clientes bloqueados obtenidos');
  }

  @Delete(':clienteId/desbloquear')
  @Requiere(PermisosCodigo.User.Update)
  async desbloquear(@Param('clienteId', ParseUUIDAllPipe) clienteId: string) {
    await this.service.desbloquear(clienteId);
    return createSuccessResponse(null, 'Cliente desbloqueado');
  }
}
