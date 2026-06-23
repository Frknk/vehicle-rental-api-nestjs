import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PagosService } from './pagos.service';
import { CreatePagoDto } from './dto/create-pago.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('pagos')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PagosController {
  constructor(private readonly service: PagosService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async create(@Body() dto: CreatePagoDto, @CurrentUser() user: AuthUser) {
    const data = await this.service.create(dto, user);
    return createSuccessResponse(data, 'Pago registrado', HttpStatus.CREATED);
  }

  @Get()
  @Requiere(PermisosCodigo.Vehiculo.View)
  async findAll(
    @Query() query: PaginationQueryDto,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.service.findAll(query, user);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Pagos obtenidos',
    );
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.findOne(id, user);
    return createSuccessResponse(data, 'Pago obtenido');
  }

  @Patch(':id/confirmar')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async confirmar(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.confirmar(id, user);
    return createSuccessResponse(data, 'Pago confirmado');
  }

  @Patch(':id/anular')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async anular(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.anular(id, user);
    return createSuccessResponse(data, 'Pago anulado');
  }
}
