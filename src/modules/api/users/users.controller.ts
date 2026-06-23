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
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AssignSucursalDto } from './dto/assign-sucursal.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Requiere(PermisosCodigo.User.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.usersService.create(createUserDto, user);
    return createSuccessResponse(
      data,
      'Usuario creado correctamente',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Requiere(PermisosCodigo.User.View)
  async findAll(@CurrentUser() user: AuthUser) {
    const data = await this.usersService.findAll(user);
    return createSuccessResponse(data, 'Usuarios obtenidos correctamente');
  }

  @Get(':id')
  @Requiere(PermisosCodigo.User.View)
  async findOne(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.usersService.findOne(id, user);
    return createSuccessResponse(data, 'Usuario obtenido correctamente');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.User.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.usersService.update(id, updateUserDto, user);
    return createSuccessResponse(data, 'Usuario actualizado correctamente');
  }

  @Get(':id/sucursales')
  @Requiere(PermisosCodigo.User.View)
  async listAssignments(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.usersService.listSucursalAssignments(id, user);
    return createSuccessResponse(
      data,
      'Asignaciones de sucursal obtenidas correctamente',
    );
  }

  @Post(':id/sucursales')
  @Requiere(PermisosCodigo.User.Update)
  async addAssignment(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: AssignSucursalDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.usersService.addSucursalAssignment(
      id,
      dto.sucursal_id,
      user,
    );
    return createSuccessResponse(data, 'Sucursal asignada correctamente');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.User.Delete)
  async remove(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.usersService.remove(id, user);
    return createSuccessResponse(null, result.message);
  }
}
