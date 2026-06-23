import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { AlquileresService } from './alquileres.service';
import { CreateAlquilerDto } from './dto/create-alquiler.dto';
import { AlquileresQueryDto } from './dto/alquileres-query.dto';
import {
  EntregarAlquilerDto,
  DevolverAlquilerDto,
} from './dto/update-alquiler-estado.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('alquileres')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AlquileresController {
  constructor(private readonly alquileresService: AlquileresService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async create(@Body() dto: CreateAlquilerDto, @CurrentUser() user: AuthUser) {
    const data = await this.alquileresService.create(dto, user);
    return createSuccessResponse(
      data,
      'Alquiler creado correctamente',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Requiere(PermisosCodigo.Vehiculo.View)
  async findAll(
    @Query() query: AlquileresQueryDto,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.alquileresService.findAll(query, user);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Alquileres obtenidos',
    );
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.alquileresService.findOne(id, user);
    return createSuccessResponse(data, 'Alquiler obtenido');
  }

  @Patch(':id/entregar')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async entregar(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: EntregarAlquilerDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.alquileresService.entregar(id, dto, user);
    return createSuccessResponse(data, 'Vehículo entregado correctamente');
  }

  @Patch(':id/devolver')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async devolver(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: DevolverAlquilerDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.alquileresService.devolver(id, dto, user);
    return createSuccessResponse(data, 'Vehículo devuelto correctamente');
  }

  @Patch(':id/preparar-liquidacion')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async prepararLiquidacion(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.alquileresService.prepararLiquidacion(id, user);
    return createSuccessResponse(data, 'Liquidación preparada correctamente');
  }

  @Patch(':id/finalizar')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async finalizar(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.alquileresService.finalizar(id, user);
    return createSuccessResponse(data, 'Alquiler finalizado correctamente');
  }

  @Patch(':id/cancelar')
  async cancelar(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: { motivo?: string },
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.alquileresService.cancelar(id, user, dto.motivo);
    return createSuccessResponse(data, 'Alquiler cancelado');
  }
}
