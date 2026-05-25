import { Controller, Get } from '@nestjs/common';
import { RolesService } from './roles.service';
import { createSuccessResponse } from 'src/common/responses/success.response';

@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  async findAll() {
    const data = await this.rolesService.findAll();
    return createSuccessResponse(data, 'Roles obtenidos correctamente');
  }
}
