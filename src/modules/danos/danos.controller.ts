import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { DanosService } from './danos.service';
import { CreateDanoDto } from './dto/create-dano.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/permisos/constants/permisos.constants';

@Controller('danos')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DanosController {
  constructor(private readonly service: DanosService) {}

  @Post()
  async create(@Body() dto: CreateDanoDto) {
    const data = await this.service.create(dto);
    return createSuccessResponse(data, 'Daño registrado');
  }

  @Get('alquiler/:alquilerId')
  async findByAlquiler(
    @Param('alquilerId', ParseUUIDAllPipe) alquilerId: string,
  ) {
    const data = await this.service.findByAlquiler(alquilerId);
    return createSuccessResponse(data, 'Daños obtenidos');
  }

  @Patch(':id/aprobar')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async aprobar(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.service.aprobar(id);
    return createSuccessResponse(data, 'Daño aprobado');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Vehiculo.Delete)
  async remove(@Param('id', ParseUUIDAllPipe) id: string) {
    await this.service.remove(id);
    return createSuccessResponse(null, 'Daño eliminado');
  }
}
