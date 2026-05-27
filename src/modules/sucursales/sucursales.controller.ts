import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { SucursalesService } from './sucursales.service';
import { CreateSucursalDto } from './dto/create-sucursal.dto';
import { UpdateSucursalDto } from './dto/update-sucursal.dto';
import { SucursalesQueryDto } from './dto/sucursales-query.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('sucursales')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class SucursalesController {
  constructor(private readonly sucursalesService: SucursalesService) {}

  @Post()
  @Requiere(PermisosCodigo.Sucursal.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateSucursalDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.sucursalesService.create(dto, user);
    return createSuccessResponse(
      data,
      'Sucursal creada correctamente',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Public()
  @Requiere(PermisosCodigo.Sucursal.View)
  async findAll(
    @Query() query: SucursalesQueryDto,
    @CurrentUser() user?: AuthUser,
  ) {
    const result = await this.sucursalesService.findAll(query, user);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Sucursales obtenidas correctamente',
    );
  }

  @Get(':id')
  @Public()
  @Requiere(PermisosCodigo.Sucursal.View)
  async findOne(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user?: AuthUser,
  ) {
    const data = await this.sucursalesService.findOne(id, user);
    return createSuccessResponse(data, 'Sucursal obtenida correctamente');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Sucursal.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdateSucursalDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.sucursalesService.update(id, dto, user);
    return createSuccessResponse(data, 'Sucursal actualizada correctamente');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Sucursal.Delete)
  async remove(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.sucursalesService.remove(id, user);
    return createSuccessResponse(null, result.message);
  }
}
