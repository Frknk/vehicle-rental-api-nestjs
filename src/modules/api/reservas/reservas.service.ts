import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Reserva, ReservaEstado } from 'src/database/entities/reserva.entity';
import { ReservaServicio } from 'src/database/entities/reserva-servicio.entity';
import { ReservaConductor } from 'src/database/entities/reserva-conductor.entity';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { BuscarReservasDto, ReservasQueryDto } from './dto/reservas-query.dto';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { VehiculoEstado } from 'src/database/enums/vehiculo-estado.enum';
import { User } from 'src/database/entities/user.entity';
import { EmpleadoSucursal } from 'src/database/entities/empleado-sucursal.entity';
import { Pago } from 'src/database/entities/pago.entity';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { RolesEnum } from 'src/database/enums/roles.enum';
import {
  applyTimeToDateOnly,
  getPeruvianNow,
} from 'src/common/helpers/date-utils';
import { ReservasRepository } from 'src/modules/database/reservas.repository';

const TRANSITIONS: Record<ReservaEstado, ReservaEstado[]> = {
  [ReservaEstado.RESERVADA_TEMPORAL]: [
    ReservaEstado.PENDIENTE_PAGO_RESERVA,
    ReservaEstado.CANCELADA,
    ReservaEstado.VENCIDA,
  ],
  [ReservaEstado.PENDIENTE_PAGO_RESERVA]: [
    ReservaEstado.RESERVADA,
    ReservaEstado.CANCELADA,
    ReservaEstado.VENCIDA,
  ],
  [ReservaEstado.RESERVADA]: [
    ReservaEstado.PENDIENTE_PAGO_SALDO,
    ReservaEstado.EN_CURSO,
    ReservaEstado.CANCELADA,
    ReservaEstado.VENCIDA,
  ],
  [ReservaEstado.PENDIENTE_PAGO_SALDO]: [
    ReservaEstado.PAGADA,
    ReservaEstado.CANCELADA,
    ReservaEstado.VENCIDA,
  ],
  [ReservaEstado.PAGADA]: [ReservaEstado.EN_CURSO, ReservaEstado.CANCELADA],
  [ReservaEstado.EN_CURSO]: [
    ReservaEstado.PENDIENTE_LIQUIDACION,
    ReservaEstado.CANCELADA,
  ],
  [ReservaEstado.PENDIENTE_LIQUIDACION]: [
    ReservaEstado.FINALIZADA,
    ReservaEstado.CANCELADA,
  ],
  [ReservaEstado.FINALIZADA]: [],
  [ReservaEstado.CANCELADA]: [],
  [ReservaEstado.VENCIDA]: [],
};

@Injectable()
export class ReservasService {
  constructor(
    private readonly reservaRepo: ReservasRepository,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateReservaDto, actor: AuthUser) {
    const vehiculo = await this.reservaRepo.findVehiculoById(dto.vehiculo_id);
    if (!vehiculo) throw new NotFoundException('Vehículo no encontrado');
    if (vehiculo.estado !== VehiculoEstado.DISPONIBLE) {
      throw new BadRequestException('El vehículo no está disponible');
    }

    let clienteId = dto.cliente_id;
    if (!clienteId || actor.role === RolesEnum.CLIENTE) clienteId = actor.id;

    const cliente = await this.reservaRepo.findUserById(clienteId);
    if (!cliente) throw new NotFoundException('Cliente no encontrado');

    await this.validarClientePuedeReservar(clienteId);

    const sucursalRecojo = await this.reservaRepo.findSucursalById(
      dto.sucursal_recojo_id,
    );
    if (!sucursalRecojo)
      throw new NotFoundException('Sucursal de recojo no encontrada');

    const sucursalDevolucion = await this.reservaRepo.findSucursalById(
      dto.sucursal_devolucion_id,
    );
    if (!sucursalDevolucion)
      throw new NotFoundException('Sucursal de devolución no encontrada');

    const ahora = getPeruvianNow();
    const inicioDefault = new Date(ahora.getTime() + 60 * 60 * 1000);
    const inicio = dto.fecha_inicio
      ? new Date(dto.fecha_inicio)
      : inicioDefault;
    const fin = applyTimeToDateOnly(new Date(dto.fecha_fin), inicio);
    const diffMs = Math.max(0, fin.getTime() - inicio.getTime());
    const dias = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    if (dias < 1) throw new BadRequestException('El alquiler mínimo es 1 día');
    if (dias > 30)
      throw new BadRequestException('El alquiler máximo es de 30 días');

    await this.validarDisponibilidad(dto.vehiculo_id, inicio, fin);

    const tarifaDiaria =
      vehiculo.precio_diario_personalizado ??
      vehiculo.categoria.precio_diario_base;
    const montoBase = Number(tarifaDiaria) * dias;
    let montoServicios = 0;
    const serviciosEntities: ReservaServicio[] = [];

    for (const item of dto.servicios_adicionales ?? []) {
      const servicio = await this.reservaRepo.findServicioById(
        item.servicio_adicional_id,
      );
      if (!servicio)
        throw new NotFoundException(
          `Servicio adicional ${item.servicio_adicional_id} no encontrado`,
        );

      const subtotal =
        servicio.tipo_cobro === 'DIARIO'
          ? Number(servicio.precio) * item.cantidad * dias
          : Number(servicio.precio) * item.cantidad;
      montoServicios += subtotal;

      const reservaServicio = new ReservaServicio();
      reservaServicio.servicio_id = item.servicio_adicional_id;
      reservaServicio.nombre_servicio = servicio.nombre;
      reservaServicio.precio_aplicado = Number(servicio.precio);
      reservaServicio.cantidad = item.cantidad;
      serviciosEntities.push(reservaServicio);
    }

    const conductoresEntities = (dto.conductores_adicionales ?? []).map(
      (item) => {
        const conductor = new ReservaConductor();
        conductor.nombres = item.nombres;
        conductor.dni = item.dni;
        conductor.precio_adicional = item.precio ?? 0;
        return conductor;
      },
    );

    const montoConductores = conductoresEntities.reduce(
      (sum, c) => sum + Number(c.precio_adicional),
      0,
    );
    const subtotal = montoBase + montoServicios + montoConductores;
    const impuestos = subtotal * 0.18;
    const total = subtotal + impuestos;
    const pagoInmediato = !!dto.metodo_pago;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const codigo = await this.reservaRepo.generarCodigoReserva();
      const reserva = this.reservaRepo.create({
        codigo_reserva: codigo,
        cliente: { id: clienteId } as User,
        vehiculo: { id: dto.vehiculo_id } as Vehiculo,
        sucursal_recojo: sucursalRecojo,
        sucursal_devolucion: sucursalDevolucion,
        fecha_reserva: ahora,
        fecha_inicio_programada: inicio,
        fecha_fin_programada: fin,
        dias_solicitados: dias,
        estado: pagoInmediato
          ? ReservaEstado.RESERVADA
          : ReservaEstado.RESERVADA_TEMPORAL,
        tarifa_diaria_aplicada: Number(tarifaDiaria),
        monto_alquiler_base: montoBase,
        monto_servicios_adicionales: montoServicios,
        monto_conductores_adic: montoConductores,
        monto_impuestos: impuestos,
        monto_descuento: 0,
        monto_total_estimado: total,
        monto_reserva_aplicado: pagoInmediato ? Number(total) * 0.3 : 0,
        observaciones: dto.observaciones ?? null,
        servicios: serviciosEntities,
        conductores: conductoresEntities,
      });

      const saved = await queryRunner.manager.save(reserva);

      const pago = this.reservaRepo.createPago({
        reserva: { id: saved.id } as Reserva,
        monto: pagoInmediato ? Number(total) * 0.3 : total,
        metodo_pago: dto.metodo_pago ?? 'PENDIENTE',
        estado_pago: pagoInmediato ? 'PAGADO' : 'PENDIENTE',
        tipo_pago: pagoInmediato ? 'RESERVA' : 'SALDO',
        transaccion_referencia: dto.transaccion_referencia ?? null,
        fecha_pago: pagoInmediato ? getPeruvianNow() : null,
      });
      await queryRunner.manager.save(pago);

      await queryRunner.manager.update(Vehiculo, dto.vehiculo_id, {
        estado: pagoInmediato
          ? VehiculoEstado.RESERVADO
          : VehiculoEstado.RESERVADO_TEMPORAL,
      });

      await queryRunner.commitTransaction();
      return this.findOne(saved.id, actor);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(query: ReservasQueryDto, actor: AuthUser) {
    return this.reservaRepo.findAllWithFilters(query, actor);
  }

  async findMine(actor: AuthUser) {
    return this.reservaRepo.findMine(actor);
  }

  async buscar(query: BuscarReservasDto, actor: AuthUser) {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes buscar reservas administrativas');
    }

    return this.reservaRepo.findReservasByQuery((qb) => {
      if (query.codigo) {
        qb.andWhere('reserva.codigo_reserva LIKE :codigo', {
          codigo: `%${query.codigo}%`,
        });
      }
      if (query.dni) {
        qb.andWhere('perfil.dni LIKE :dni', { dni: `%${query.dni}%` });
      }
      if (query.nombre) {
        qb.andWhere(
          '(perfil.nombres LIKE :nombre OR perfil.apellido_paterno LIKE :nombre OR perfil.apellido_materno LIKE :nombre)',
          { nombre: `%${query.nombre}%` },
        );
      }
      if (query.placa) {
        qb.andWhere('vehiculo.placa LIKE :placa', {
          placa: `%${query.placa}%`,
        });
      }
    });
  }

  async findOne(id: string, actor?: AuthUser | null) {
    const reserva = await this.reservaRepo.findById(id);
    if (!reserva) throw new NotFoundException('Reserva no encontrada');

    if (
      actor &&
      actor.role === RolesEnum.CLIENTE &&
      reserva.cliente_id !== actor.id
    ) {
      throw new ForbiddenException('No tienes acceso a esta reserva');
    }

    return reserva;
  }

  async transicionarEstado(
    id: string,
    targetEstado: ReservaEstado,
    actor: AuthUser,
    motivo?: string,
  ) {
    const reserva = await this.findOne(id, actor);

    const allowed = TRANSITIONS[reserva.estado];
    if (!allowed?.includes(targetEstado)) {
      throw new BadRequestException(
        `No se puede pasar de ${reserva.estado} a ${targetEstado}`,
      );
    }

    reserva.estado = targetEstado;
    if (motivo) reserva.observaciones = motivo;
    await this.reservaRepo.save(reserva);

    if (
      targetEstado === ReservaEstado.CANCELADA ||
      targetEstado === ReservaEstado.VENCIDA
    ) {
      await this.reservaRepo.updateVehiculoEstado(
        reserva.vehiculo_id,
        VehiculoEstado.DISPONIBLE,
      );
    }

    return this.findOne(id, actor);
  }

  async confirmarPagoReserva(
    id: string,
    dto: { metodo_pago: string; transaccion_referencia?: string },
    actor: AuthUser,
  ) {
    const reserva = await this.findOne(id, actor);

    if (
      reserva.estado !== ReservaEstado.RESERVADA_TEMPORAL &&
      reserva.estado !== ReservaEstado.PENDIENTE_PAGO_RESERVA
    ) {
      throw new BadRequestException(
        'La reserva no está pendiente de pago de reserva',
      );
    }

    const pago = this.reservaRepo.createPago({
      reserva: { id } as Reserva,
      monto: dto.metodo_pago ? Number(reserva.monto_total_estimado) * 0.3 : 0,
      metodo_pago: dto.metodo_pago,
      estado_pago: 'PAGADO',
      tipo_pago: 'RESERVA',
      transaccion_referencia: dto.transaccion_referencia ?? null,
      fecha_pago: getPeruvianNow(),
    });
    await this.reservaRepo.savePago(pago);

    reserva.estado = ReservaEstado.RESERVADA;
    reserva.monto_reserva_aplicado = Number(pago.monto);
    await this.reservaRepo.save(reserva);

    await this.reservaRepo.updateVehiculoEstado(
      reserva.vehiculo_id,
      VehiculoEstado.RESERVADO,
    );

    return this.findOne(id, actor);
  }

  async pagarSaldo(
    id: string,
    dto: { metodo_pago: string; transaccion_referencia?: string },
    actor: AuthUser,
  ) {
    const reserva = await this.findOne(id, actor);

    if (
      reserva.estado !== ReservaEstado.RESERVADA &&
      reserva.estado !== ReservaEstado.PENDIENTE_PAGO_SALDO
    ) {
      throw new BadRequestException(
        'La reserva no está en estado de pago de saldo',
      );
    }

    const totalPagado = (reserva.pagos ?? [])
      .filter((p) => p.estado_pago === 'PAGADO')
      .reduce((sum, p) => sum + Number(p.monto), 0);

    const saldo = Number(reserva.monto_total_estimado) - totalPagado;
    if (saldo <= 0) {
      throw new BadRequestException('La reserva ya está completamente pagada');
    }

    const pago = this.reservaRepo.createPago({
      reserva: { id } as Reserva,
      monto: saldo,
      metodo_pago: dto.metodo_pago,
      estado_pago: 'PAGADO',
      tipo_pago: 'SALDO',
      transaccion_referencia: dto.transaccion_referencia ?? null,
      fecha_pago: getPeruvianNow(),
    });
    await this.reservaRepo.savePago(pago);

    reserva.estado = ReservaEstado.PAGADA;
    await this.reservaRepo.save(reserva);

    return this.findOne(id, actor);
  }

  async activarAlquiler(id: string, actor: AuthUser) {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes activar alquileres');
    }

    const reserva = await this.findOne(id);
    if (reserva.estado !== ReservaEstado.PAGADA) {
      throw new BadRequestException(
        'La reserva debe estar en estado PAGADA para activar el alquiler',
      );
    }
    if (reserva.alquileres?.length) {
      throw new BadRequestException('La reserva ya tiene un alquiler asociado');
    }

    // Validate employee belongs to sucursal_recojo (only EMPLEADO role must be assigned)
    if (
      actor.role !== RolesEnum.SUPER_ADMIN &&
      actor.role !== RolesEnum.ADMIN
    ) {
      const asignacion = await this.dataSource.manager.findOne(
        EmpleadoSucursal,
        {
          where: {
            empleado_id: actor.id,
            sucursal_id: reserva.sucursal_recojo_id,
            esta_activo: true,
          },
        },
      );
      if (!asignacion) {
        throw new ForbiddenException('No perteneces a la sucursal de recojo');
      }
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Create alquiler in PENDIENTE_ENTREGA state.
      // Vehicle stays RESERVADO and reserva stays PAGADA until employee confirms physical delivery.
      const alquiler = this.reservaRepo.createAlquilerEntity({
        reserva: { id: reserva.id } as Reserva,
        estado: 'PENDIENTE_ENTREGA' as any,
      });
      const savedAlquiler = await queryRunner.manager.save(alquiler);

      // Link existing payments to the alquiler
      await queryRunner.manager.update(
        Pago,
        { reserva_id: reserva.id },
        { alquiler_id: savedAlquiler.id },
      );

      // NOTE: Vehicle remains RESERVADO and reserva remains PAGADA.
      // State transitions to EN_USO / EN_CURSO happen in alquileres.service.ts#entregar()

      await queryRunner.commitTransaction();
      return { id: savedAlquiler.id, reserva: { id: reserva.id } };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async cancelar(id: string, actor: AuthUser, motivo?: string) {
    const reserva = await this.findOne(id, actor);

    const allowed = TRANSITIONS[reserva.estado];
    if (!allowed?.includes(ReservaEstado.CANCELADA)) {
      throw new BadRequestException('No se puede cancelar esta reserva');
    }

    reserva.estado = ReservaEstado.CANCELADA;
    reserva.observaciones = motivo ?? reserva.observaciones;
    await this.reservaRepo.save(reserva);

    await this.reservaRepo.updateVehiculoEstado(
      reserva.vehiculo_id,
      VehiculoEstado.DISPONIBLE,
    );

    return this.findOne(id, actor);
  }

  private async validarClientePuedeReservar(clienteId: string) {
    const docs = await this.reservaRepo.findDocumentosByUsuarioId(clienteId);
    const frontalAprobado = docs.some(
      (d) =>
        d.tipo_documento === 'DNI_FRONTAL' &&
        d.estado_validacion === 'APROBADO',
    );
    const reversoAprobado = docs.some(
      (d) =>
        d.tipo_documento === 'DNI_REVERSO' &&
        d.estado_validacion === 'APROBADO',
    );
    if (!frontalAprobado || !reversoAprobado) {
      throw new BadRequestException(
        'Debes validar tu DNI (frontal y reverso) antes de realizar una reserva.',
      );
    }

    const bloqueado =
      await this.reservaRepo.findBloqueadoByClienteId(clienteId);
    if (bloqueado) {
      throw new ForbiddenException(
        `No puedes realizar reservas porque has sido bloqueado. Motivo: ${bloqueado.motivo}`,
      );
    }

    const reservasActivas =
      await this.reservaRepo.countReservasActivas(clienteId);
    if (reservasActivas >= 3) {
      throw new BadRequestException(
        'Has alcanzado el límite de 3 reservas activas. Completa o cancela una reserva existente antes de crear una nueva.',
      );
    }
  }

  private async validarDisponibilidad(
    vehiculoId: string,
    inicio: Date,
    fin: Date,
  ) {
    const count = await this.reservaRepo.countReservasSolapadas(
      vehiculoId,
      inicio,
      fin,
    );
    if (count > 0) {
      throw new BadRequestException(
        'El vehículo ya tiene una reserva en ese rango de fechas',
      );
    }
  }
}
