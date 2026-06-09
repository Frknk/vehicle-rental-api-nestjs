import { Controller, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { PerfilesService } from './perfiles.service';
import { UpdatePerfilDto } from './dto/update-perfil.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { DocumentosIdentidadService } from 'src/modules/documentos-identidad/documentos-identidad.service';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('perfiles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PerfilesController {
  constructor(
    private readonly perfilesService: PerfilesService,
    private readonly documentosService: DocumentosIdentidadService,
  ) {}

  @Get()
  @Requiere(PermisosCodigo.Perfil.View)
  async findAll(@CurrentUser() user: AuthUser) {
    const data = await this.perfilesService.findAll(user);
    return createSuccessResponse(data, 'Perfiles obtenidos correctamente');
  }

  @Get('me')
  @Requiere(PermisosCodigo.Perfil.View)
  async findMyProfile(@CurrentUser() user: AuthUser) {
    const perfil = await this.perfilesService.findOne(user.id, user);
    const docs = await this.documentosService.obtenerDocumentos(user);
    const validacion = this.perfilesService.obtenerEstadoValidacion(
      perfil,
      docs,
    );
    return createSuccessResponse(
      { ...perfil, validacion },
      'Perfil obtenido correctamente',
    );
  }

  @Get(':id')
  @Requiere(PermisosCodigo.Perfil.View)
  async findOne(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.perfilesService.findOne(id, user);
    const docs = await this.documentosService.obtenerDocumentos(user);
    const validacion = this.perfilesService.obtenerEstadoValidacion(data, docs);
    return createSuccessResponse(
      { ...data, validacion },
      'Perfil obtenido correctamente',
    );
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Perfil.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() updatePerfilDto: UpdatePerfilDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.perfilesService.update(id, updatePerfilDto, user);
    return createSuccessResponse(data, 'Perfil actualizado correctamente');
  }
}
