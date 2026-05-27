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
import { VehiculosService } from './vehiculos.service';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { UpdateVehiculoDto } from './dto/update-vehiculo.dto';
import { VehiculosQueryDto } from './dto/vehiculos-query.dto';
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

@Controller('vehiculos')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class VehiculosController {
  constructor(private readonly vehiculosService: VehiculosService) {}

  @Post()
  @Requiere(PermisosCodigo.Vehiculo.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateVehiculoDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.vehiculosService.create(dto, user);
    return createSuccessResponse(
      data,
      'Vehículo creado correctamente',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Public()
  @Requiere(PermisosCodigo.Vehiculo.View)
  async findAll(
    @Query() query: VehiculosQueryDto,
    @CurrentUser() user?: AuthUser,
  ) {
    const result = await this.vehiculosService.findAll(query, user);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Vehículos obtenidos correctamente',
    );
  }

  @Get(':id')
  @Public()
  @Requiere(PermisosCodigo.Vehiculo.View)
  async findOne(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user?: AuthUser,
  ) {
    const data = await this.vehiculosService.findOne(id, user);
    return createSuccessResponse(data, 'Vehículo obtenido correctamente');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdateVehiculoDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.vehiculosService.update(id, dto, user);
    return createSuccessResponse(data, 'Vehículo actualizado correctamente');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Vehiculo.Delete)
  async remove(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.vehiculosService.remove(id, user);
    return createSuccessResponse(null, result.message);
  }
}
