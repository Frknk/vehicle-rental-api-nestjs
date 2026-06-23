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
import { PermisosService } from './permisos.service';
import { CreatePermisoDto } from './dto/create-permiso.dto';
import { UpdatePermisoDto } from './dto/update-permiso.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';

@Controller('permisos')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PermisosController {
  constructor(private readonly permisosService: PermisosService) {}

  @Post()
  @Requiere(PermisosCodigo.Permiso.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreatePermisoDto) {
    const data = await this.permisosService.create(dto);
    return createSuccessResponse(
      data,
      'Permiso creado correctamente',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Requiere(PermisosCodigo.Permiso.View)
  async findAll() {
    const data = await this.permisosService.findAll();
    return createSuccessResponse(data, 'Permisos obtenidos correctamente');
  }

  @Get(':id')
  @Requiere(PermisosCodigo.Permiso.View)
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.permisosService.findOne(id);
    return createSuccessResponse(data, 'Permiso obtenido correctamente');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Permiso.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdatePermisoDto,
  ) {
    const data = await this.permisosService.update(id, dto);
    return createSuccessResponse(data, 'Permiso actualizado correctamente');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Permiso.Delete)
  async remove(@Param('id', ParseUUIDAllPipe) id: string) {
    await this.permisosService.remove(id);
    return createSuccessResponse(null, 'Permiso eliminado correctamente');
  }
}
