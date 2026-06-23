import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ModulosService } from './modulos.service';
import { CreateModuloDto } from './dto/create-modulo.dto';
import { UpdateModuloDto } from './dto/update-modulo.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';

@Controller('modulos')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ModulosController {
  constructor(private readonly modulosService: ModulosService) {}

  @Post()
  @Requiere(PermisosCodigo.Modulo.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateModuloDto) {
    const data = await this.modulosService.create(dto);
    return createSuccessResponse(
      data,
      'Módulo creado correctamente',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Requiere(PermisosCodigo.Modulo.View)
  async findAll() {
    const data = await this.modulosService.findAll();
    return createSuccessResponse(data, 'Módulos obtenidos correctamente');
  }

  @Get(':id')
  @Requiere(PermisosCodigo.Modulo.View)
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.modulosService.findOne(id);
    return createSuccessResponse(data, 'Módulo obtenido correctamente');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Modulo.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdateModuloDto,
  ) {
    const data = await this.modulosService.update(id, dto);
    return createSuccessResponse(data, 'Módulo actualizado correctamente');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Modulo.Delete)
  async remove(@Param('id', ParseUUIDAllPipe) id: string) {
    await this.modulosService.remove(id);
    return createSuccessResponse(null, 'Módulo eliminado correctamente');
  }
}
