import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { PermisosService } from 'src/modules/api/permisos/permisos.service';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';

@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RolesController {
  constructor(
    private readonly rolesService: RolesService,
    private readonly permisosService: PermisosService,
  ) {}

  @Get()
  @Requiere(PermisosCodigo.Rol.View)
  async findAll() {
    const data = await this.rolesService.findAll();
    return createSuccessResponse(data, 'Roles obtenidos correctamente');
  }

  @Get(':rolId/permisos')
  @Requiere(PermisosCodigo.Rol.View)
  async getPermisos(@Param('rolId', ParseUUIDAllPipe) rolId: string) {
    const data = await this.permisosService.getPermisosByRole(rolId);
    return createSuccessResponse(
      data,
      'Permisos del rol obtenidos correctamente',
    );
  }

  @Post(':rolId/permisos')
  @Requiere(PermisosCodigo.Permiso.Create)
  @HttpCode(HttpStatus.CREATED)
  async assignPermisos(
    @Param('rolId', ParseUUIDAllPipe) rolId: string,
    @Body() body: { permisoIds: string[] },
  ) {
    await this.permisosService.assignPermisosToRole(rolId, body.permisoIds);
    return createSuccessResponse(null, 'Permisos asignados correctamente');
  }

  @Delete(':rolId/permisos/:permisoId')
  @Requiere(PermisosCodigo.Permiso.Delete)
  async removePermiso(
    @Param('rolId', ParseUUIDAllPipe) rolId: string,
    @Param('permisoId', ParseUUIDAllPipe) permisoId: string,
  ) {
    await this.permisosService.removePermisoFromRole(rolId, permisoId);
    return createSuccessResponse(
      null,
      'Permiso removido del rol correctamente',
    );
  }
}
