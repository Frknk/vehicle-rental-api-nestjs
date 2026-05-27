import { Controller, Get, UseGuards } from '@nestjs/common';
import { RolesService } from './roles.service';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/permisos/constants/permisos.constants';

@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @Requiere(PermisosCodigo.Rol.View)
  async findAll() {
    const data = await this.rolesService.findAll();
    return createSuccessResponse(data, 'Roles obtenidos correctamente');
  }
}
