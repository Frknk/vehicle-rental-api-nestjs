import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ReservasService } from './reservas.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { BuscarReservasDto, ReservasQueryDto } from './dto/reservas-query.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';

@Controller('reservas')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateReservaDto, @CurrentUser() user: AuthUser) {
    const data = await this.reservasService.create(dto, user);
    return createSuccessResponse(
      data,
      'Reserva creada correctamente',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Requiere(PermisosCodigo.Vehiculo.View)
  async findAll(
    @Query() query: ReservasQueryDto,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.reservasService.findAll(query, user);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Reservas obtenidas',
    );
  }

  @Get('mis-reservas')
  async findMine(@CurrentUser() user: AuthUser) {
    const data = await this.reservasService.findMine(user);
    return createSuccessResponse(data, 'Mis reservas obtenidas');
  }

  @Get('buscar')
  @Requiere(PermisosCodigo.Vehiculo.View)
  async buscar(
    @Query() query: BuscarReservasDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.reservasService.buscar(query, user);
    return createSuccessResponse(data, 'Reservas encontradas');
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.reservasService.findOne(id, user);
    return createSuccessResponse(data, 'Reserva obtenida');
  }

  @Patch(':id/confirmar-pago-reserva')
  async confirmarPagoReserva(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: { metodo_pago: string; transaccion_referencia?: string },
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.reservasService.confirmarPagoReserva(id, dto, user);
    return createSuccessResponse(data, 'Pago de reserva confirmado');
  }

  @Patch(':id/pagar-saldo')
  async pagarSaldo(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: { metodo_pago: string; transaccion_referencia?: string },
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.reservasService.pagarSaldo(id, dto, user);
    return createSuccessResponse(data, 'Saldo pagado correctamente');
  }

  @Patch(':id/cancelar')
  async cancelar(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: { motivo?: string },
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.reservasService.cancelar(id, user, dto.motivo);
    return createSuccessResponse(data, 'Reserva cancelada');
  }

  @Post(':id/activar-alquiler')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async activarAlquiler(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.reservasService.activarAlquiler(id, user);
    return createSuccessResponse(data, 'Alquiler activado');
  }
}
