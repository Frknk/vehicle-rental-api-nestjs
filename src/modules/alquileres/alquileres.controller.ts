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
import {
  EntregarAlquilerDto,
  DevolverAlquilerDto,
  AnularAlquilerDto,
} from './dto/update-alquiler-estado.dto';
import { AlquileresQueryDto } from './dto/alquileres-query.dto';
import { CreatePagoDto } from 'src/modules/pagos/dto/create-pago.dto';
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
import { CreatePagoPenalidadDto } from './dto/create-pago-penalidad.dto';

@Controller('alquileres')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AlquileresController {
  constructor(private readonly alquileresService: AlquileresService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateAlquilerDto, @CurrentUser() user: AuthUser) {
    const data = await this.alquileresService.create(dto, user);
    return createSuccessResponse(
      data,
      'Reserva creada correctamente',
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

  @Get('mis-reservas')
  @Public()
  async findMyReservations(@CurrentUser() user: AuthUser) {
    const data = await this.alquileresService.findMyReservations(user);
    return createSuccessResponse(data, 'Mis reservas obtenidas');
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user?: AuthUser,
  ) {
    const data = await this.alquileresService.findOne(id, user);
    return createSuccessResponse(data, 'Alquiler obtenido');
  }

  @Patch(':id/confirmar-pago')
  async confirmarPago(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: CreatePagoDto,
  ) {
    const data = await this.alquileresService.confirmarPagoReserva(id, dto);
    return createSuccessResponse(data, 'Pago de reserva confirmado');
  }

  @Patch(':id/pagar-saldo')
  async pagarSaldo(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: CreatePagoDto,
  ) {
    const data = await this.alquileresService.pagarSaldo(id, dto);
    return createSuccessResponse(data, 'Saldo pagado correctamente');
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

  @Patch(':id/completar-devolucion')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async completarDevolucion(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.alquileresService.completarDevolucion(id, user);
    return createSuccessResponse(data, 'Devolución completada correctamente');
  }

  @Patch(':id/anular')
  async anular(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: AnularAlquilerDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.alquileresService.anular(id, dto, user);
    return createSuccessResponse(data, 'Reserva anulada');
  }

  @Get(':id/reporte-devolucion')
  @Requiere(PermisosCodigo.Vehiculo.View)
  async getReporteDevolucion(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() _user: AuthUser,
  ) {
    const data = await this.alquileresService.getReporteDevolucion(id);
    return createSuccessResponse(data, 'Reporte de devolución obtenido');
  }

  @Patch(':id/cobrar-penalidades')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async cobrarPenalidades(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: CreatePagoPenalidadDto,
    @CurrentUser() _user: AuthUser,
  ) {
    const data = await this.alquileresService.cobrarPenalidades(id, dto);
    return createSuccessResponse(data, 'Penalidades cobradas correctamente');
  }
}
