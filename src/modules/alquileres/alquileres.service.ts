import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { Alquiler, AlquilerEstado } from './entities/alquiler.entity';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { DocumentoUsuario } from 'src/modules/documentos-usuario/entities/documento-usuario.entity';
import { ServicioAdicional } from 'src/modules/servicios-adicionales/entities/servicio-adicional.entity';
import { AlquilerServicio } from 'src/modules/servicios-adicionales/entities/alquiler-servicio.entity';
import { Inspeccion } from 'src/modules/inspecciones/entities/inspeccion.entity';
import { Pago } from 'src/modules/pagos/entities/pago.entity';
import { ClienteBloqueado } from 'src/modules/clientes-bloqueados/entities/cliente-bloqueado.entity';
import { DanoAlquiler } from 'src/modules/danos/entities/dano-alquiler.entity';
import { applyTimeToDateOnly } from 'src/common/helpers/date-utils';
import { CreateAlquilerDto } from './dto/create-alquiler.dto';
import {
  EntregarAlquilerDto,
  DevolverAlquilerDto,
  AnularAlquilerDto,
} from './dto/update-alquiler-estado.dto';
import { AlquileresQueryDto } from './dto/alquileres-query.dto';
import { CreatePagoDto } from 'src/modules/pagos/dto/create-pago.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { FleetScopeService } from 'src/modules/permisos/fleet-scope.service';
import { AccessScopeService } from 'src/modules/permisos/access-scope.service';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';
import { VehiculoEstado } from 'src/modules/vehiculos/enum/vehiculo-estado.enum';

@Injectable()
export class AlquileresService {
  constructor(
    @InjectRepository(Alquiler)
    private readonly alquilerRepository: Repository<Alquiler>,

    @InjectRepository(Vehiculo)
    private readonly vehiculoRepository: Repository<Vehiculo>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(ServicioAdicional)
    private readonly servicioAdicionalRepository: Repository<ServicioAdicional>,

    @InjectRepository(Inspeccion)
    private readonly inspeccionRepository: Repository<Inspeccion>,

    @InjectRepository(Pago)
    private readonly pagoRepository: Repository<Pago>,

    @InjectRepository(ClienteBloqueado)
    private readonly clienteBloqueadoRepository: Repository<ClienteBloqueado>,

    @InjectRepository(DanoAlquiler)
    private readonly danoRepository: Repository<DanoAlquiler>,

    @InjectRepository(DocumentoUsuario)
    private readonly docsRepository: Repository<DocumentoUsuario>,

    private readonly dataSource: DataSource,
    private readonly fleetScope: FleetScopeService,
    private readonly accessScope: AccessScopeService,
  ) {}

  async create(dto: CreateAlquilerDto, actor: AuthUser) {
    const vehiculo = await this.vehiculoRepository.findOne({
      where: { id: dto.vehiculo_id },
      relations: { categoria: true, sucursal_actual: { empresa: true } },
    });
    if (!vehiculo) throw new NotFoundException('Vehículo no encontrado');
    if (vehiculo.estado !== VehiculoEstado.DISPONIBLE) {
      throw new BadRequestException('El vehículo no está disponible');
    }

    let clienteId = dto.cliente_id;
    if (!clienteId || actor.role === RolesEnum.CLIENTE) {
      clienteId = actor.id;
    }

    const cliente = await this.userRepository.findOne({
      where: { id: clienteId },
      relations: { perfil: true },
    });
    if (!cliente) throw new NotFoundException('Cliente no encontrado');

    // Validar que el cliente tenga DNI frontal y reverso aprobados
    const docs = await this.docsRepository.find({
      where: { usuario_id: clienteId },
    });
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

    // Verificar lista negra
    const bloqueado = await this.clienteBloqueadoRepository.findOne({
      where: { cliente_id: clienteId, esta_activo: true },
    });
    if (bloqueado) {
      throw new ForbiddenException(
        'No puedes realizar reservas porque has sido bloqueado. Motivo: ' +
          bloqueado.motivo,
      );
    }

    // Límite de reservas activas por cliente
    const activas = await this.alquilerRepository.count({
      where: {
        cliente_id: clienteId,
        estado: In([
          AlquilerEstado.PENDIENTE_PAGO,
          AlquilerEstado.RESERVADO,
          AlquilerEstado.CONFIRMADO,
          AlquilerEstado.LISTO_ENTREGA,
          AlquilerEstado.ENTREGADO_PROCESO,
        ]),
      },
    });
    if (activas >= 3) {
      throw new BadRequestException(
        'Has alcanzado el límite de 3 reservas activas. Completa o cancela una reserva existente antes de crear una nueva.',
      );
    }

    const sucursalRecojo = await this.fleetScope.findSucursalOrFail(
      dto.sucursal_recojo_id,
    );
    const sucursalDevolucion = await this.fleetScope.findSucursalOrFail(
      dto.sucursal_devolucion_id,
    );

    // Auto-asignar: fecha_inicio_programada = ahora + 1 hora (ventana para recoger)
    const ahora = new Date();
    const inicio = new Date(ahora.getTime() + 60 * 60 * 1000);

    // Calcular días solicitados desde las fechas originales del cliente
    const origenInicio = dto.fecha_inicio_programada
      ? new Date(dto.fecha_inicio_programada)
      : inicio;
    const origenFin = applyTimeToDateOnly(
      new Date(dto.fecha_fin_programada),
      origenInicio,
    );
    const diffMs = Math.max(0, origenFin.getTime() - origenInicio.getTime());
    const dias = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    // Validar mínimo 24h y máximo 30d
    if (dias < 1) {
      throw new BadRequestException(
        'El alquiler mínimo es de 24 horas (1 día completo)',
      );
    }
    if (dias > 30) {
      throw new BadRequestException('El alquiler máximo es de 30 días');
    }

    // fecha_fin_programada = inicio + días solicitados
    const fin = new Date(inicio.getTime() + dias * 24 * 60 * 60 * 1000);

    const overlapping = await this.alquilerRepository
      .createQueryBuilder('a')
      .where('a.vehiculo_id = :vehiculoId', { vehiculoId: dto.vehiculo_id })
      .andWhere('a.estado IN (:...estadosActivos)', {
        estadosActivos: [
          AlquilerEstado.PENDIENTE_PAGO,
          AlquilerEstado.RESERVADO,
          AlquilerEstado.CONFIRMADO,
          AlquilerEstado.LISTO_ENTREGA,
          AlquilerEstado.ENTREGADO_PROCESO,
        ],
      })
      .andWhere(
        'a.fecha_inicio_programada < :fin AND a.fecha_fin_programada > :inicio',
        {
          inicio,
          fin,
        },
      )
      .getCount();

    if (overlapping > 0) {
      throw new BadRequestException(
        'El vehículo ya tiene una reserva en ese rango de fechas',
      );
    }

    const tarifaDiaria =
      vehiculo.precio_diario_personalizado ??
      vehiculo.categoria.precio_diario_base;
    const montoBase = Number(tarifaDiaria) * dias;

    let montoServicios = 0;
    const serviciosEntities: AlquilerServicio[] = [];

    if (dto.servicios_adicionales?.length) {
      for (const item of dto.servicios_adicionales) {
        const servicio = await this.servicioAdicionalRepository.findOne({
          where: { id: item.servicio_adicional_id },
        });
        if (!servicio)
          throw new NotFoundException(
            `Servicio adicional ${item.servicio_adicional_id} no encontrado`,
          );

        const subtotal =
          servicio.tipo_cobro === 'DIARIO'
            ? Number(servicio.precio) * item.cantidad * dias
            : Number(servicio.precio) * item.cantidad;

        montoServicios += subtotal;

        const as = new AlquilerServicio();
        as.servicio_adicional_id = item.servicio_adicional_id;
        as.precio_aplicado = Number(servicio.precio);
        as.cantidad = item.cantidad;
        serviciosEntities.push(as);
      }
    }

    const baseConServicios = montoBase + montoServicios;
    const impuestos = baseConServicios * 0.18;
    const total = baseConServicios + impuestos;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const pagoInmediato = !!dto.metodo_pago;
      const alquiler = this.alquilerRepository.create({
        cliente: { id: clienteId } as User,
        vehiculo: { id: dto.vehiculo_id } as Vehiculo,
        sucursal_recojo: sucursalRecojo,
        sucursal_devolucion: sucursalDevolucion,
        fecha_inicio_programada: inicio,
        fecha_fin_programada: fin,
        dias_solicitados: dias,
        kilometraje_inicial: vehiculo.kilometraje,
        nivel_combustible_inicial: '1/1',
        tarifa_diaria_aplicada: Number(tarifaDiaria),
        monto_alquiler_base: montoBase,
        monto_servicios_adicionales: montoServicios,
        monto_impuestos: impuestos,
        monto_descuento: 0,
        monto_total: total,
        estado: pagoInmediato
          ? AlquilerEstado.RESERVADO
          : AlquilerEstado.PENDIENTE_PAGO,
        observaciones: dto.observaciones ?? null,
        servicios: serviciosEntities,
      });

      const saved = await queryRunner.manager.save(alquiler);

      if (pagoInmediato) {
        // Pago inmediato: cobrar 30% (depósito de reserva), vehículo sigue DISPONIBLE
        const deposito = Number(total) * 0.3;
        const pago = this.pagoRepository.create({
          alquiler: { id: saved.id } as Alquiler,
          monto: deposito,
          metodo_pago: dto.metodo_pago,
          estado_pago: 'PAGADO',
          tipo_pago: 'RESERVA',
          transaccion_referencia: dto.transaccion_referencia ?? null,
          fecha_pago: new Date(),
        });
        await queryRunner.manager.save(pago);
      } else {
        // Reserva sin pago: crear pago PENDIENTE
        const pago = this.pagoRepository.create({
          alquiler: { id: saved.id } as Alquiler,
          monto: total,
          metodo_pago: 'PENDIENTE',
          estado_pago: 'PENDIENTE',
          tipo_pago: 'SALDO',
        });
        await queryRunner.manager.save(pago);
      }

      await queryRunner.commitTransaction();

      return this.alquilerRepository.findOne({
        where: { id: saved.id },
        relations: {
          cliente: true,
          vehiculo: true,
          sucursal_recojo: true,
          sucursal_devolucion: true,
          servicios: { servicio_adicional: true },
          pagos: true,
          inspecciones: true,
        },
      });
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async confirmarPagoReserva(alquilerId: string, pagoDto: CreatePagoDto) {
    const alquiler = await this.alquilerRepository.findOne({
      where: { id: alquilerId },
    });
    if (!alquiler) throw new NotFoundException('Alquiler no encontrado');
    if (alquiler.estado !== AlquilerEstado.PENDIENTE_PAGO) {
      throw new BadRequestException(
        'El alquiler no está en estado PENDIENTE_PAGO',
      );
    }

    // Validar que el monto cubra al menos el 30% (depósito de reserva)
    const depositoMinimo = Number(alquiler.monto_total) * 0.3;
    if (Number(pagoDto.monto) < depositoMinimo) {
      throw new BadRequestException(
        `El pago mínimo de reserva es ${depositoMinimo.toFixed(2)} (30% del total)`,
      );
    }

    const pago = this.pagoRepository.create({
      alquiler: { id: alquilerId } as Alquiler,
      monto: pagoDto.monto,
      metodo_pago: pagoDto.metodo_pago,
      estado_pago: 'PAGADO',
      tipo_pago: 'RESERVA',
      transaccion_referencia: pagoDto.transaccion_referencia ?? null,
      fecha_pago: new Date(),
    });
    await this.pagoRepository.save(pago);

    alquiler.estado = AlquilerEstado.RESERVADO;
    await this.alquilerRepository.save(alquiler);

    // Marcar vehículo como no disponible (RENTADO) al confirmar reserva
    await this.vehiculoRepository.update(alquiler.vehiculo_id, {
      estado: VehiculoEstado.RENTADO,
    });

    return this.findOne(alquilerId);
  }

  async pagarSaldo(alquilerId: string, pagoDto: CreatePagoDto) {
    const alquiler = await this.alquilerRepository.findOne({
      where: { id: alquilerId },
      relations: { pagos: true },
    });
    if (!alquiler) throw new NotFoundException('Alquiler no encontrado');
    if (alquiler.estado !== AlquilerEstado.RESERVADO) {
      throw new BadRequestException(
        'El alquiler debe estar en estado RESERVADO para pagar el saldo',
      );
    }

    const yaPagado =
      alquiler.pagos
        ?.filter((p) => p.estado_pago === 'PAGADO')
        .reduce((sum, p) => sum + Number(p.monto), 0) || 0;

    const saldo = Number(alquiler.monto_total) - yaPagado;
    if (saldo <= 0) {
      throw new BadRequestException('El alquiler ya está completamente pagado');
    }

    const pago = this.pagoRepository.create({
      alquiler: { id: alquilerId } as Alquiler,
      monto: saldo,
      metodo_pago: pagoDto.metodo_pago,
      estado_pago: 'PAGADO',
      tipo_pago: 'SALDO',
      transaccion_referencia: pagoDto.transaccion_referencia ?? null,
      fecha_pago: new Date(),
    });
    await this.pagoRepository.save(pago);

    return this.findOne(alquilerId);
  }

  async findAll(
    query: AlquileresQueryDto | undefined,
    actor?: AuthUser | null,
  ) {
    await this.revisarVencidas();
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const qb = this.alquilerRepository
      .createQueryBuilder('alquiler')
      .leftJoinAndSelect('alquiler.cliente', 'cliente')
      .leftJoinAndSelect('alquiler.vehiculo', 'vehiculo')
      .leftJoinAndSelect('alquiler.sucursal_recojo', 'sucursal_recojo')
      .leftJoinAndSelect('alquiler.sucursal_devolucion', 'sucursal_devolucion')
      .leftJoinAndSelect('alquiler.servicios', 'servicios')
      .leftJoinAndSelect('servicios.servicio_adicional', 'servicio_adicional')
      .leftJoinAndSelect('alquiler.pagos', 'pagos')
      .orderBy('alquiler.fecha_creacion', 'DESC');

    this.fleetScope.applyAlquilerListScope(qb, actor);

    if (query?.estado) {
      qb.andWhere('alquiler.estado = :estado', { estado: query.estado });
    }
    if (query?.cliente_id) {
      qb.andWhere('alquiler.cliente_id = :clienteId', {
        clienteId: query.cliente_id,
      });
    }
    if (query?.vehiculo_id) {
      qb.andWhere('alquiler.vehiculo_id = :vehiculoId', {
        vehiculoId: query.vehiculo_id,
      });
    }
    if (query?.sucursal_id) {
      qb.andWhere(
        '(alquiler.sucursal_recojo_id = :sucursalId OR alquiler.sucursal_devolucion_id = :sucursalId)',
        {
          sucursalId: query.sucursal_id,
        },
      );
    }
    if (query?.fecha_desde) {
      qb.andWhere('alquiler.fecha_inicio_programada >= :desde', {
        desde: query.fecha_desde,
      });
    }
    if (query?.fecha_hasta) {
      qb.andWhere('alquiler.fecha_fin_programada <= :hasta', {
        hasta: query.fecha_hasta,
      });
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: string, actor?: AuthUser | null) {
    await this.revisarVencidas();
    const alquiler = await this.alquilerRepository.findOne({
      where: { id },
      relations: {
        cliente: { perfil: true },
        vehiculo: { categoria: true },
        sucursal_recojo: true,
        sucursal_devolucion: true,
        servicios: { servicio_adicional: true },
        pagos: true,
        inspecciones: { inspector: true },
        incidencias: { usuario: true },
        danos: true,
        calificaciones: true,
      },
    });
    if (!alquiler) throw new NotFoundException('Alquiler no encontrado');

    if (
      actor &&
      actor.role === RolesEnum.CLIENTE &&
      alquiler.cliente_id !== actor.id
    ) {
      throw new ForbiddenException('No tienes acceso a este alquiler');
    }

    return alquiler;
  }

  async findMyReservations(actor: AuthUser) {
    await this.revisarVencidas();
    return this.alquilerRepository.find({
      where: { cliente_id: actor.id },
      relations: {
        vehiculo: { categoria: true },
        sucursal_recojo: true,
        sucursal_devolucion: true,
        servicios: { servicio_adicional: true },
        pagos: true,
        incidencias: true,
        danos: true,
      },
      order: { fecha_creacion: 'DESC' },
    });
  }

  async entregar(id: string, dto: EntregarAlquilerDto, actor: AuthUser) {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes realizar entregas');
    }

    const alquiler = await this.findOne(id);

    if (alquiler.estado !== AlquilerEstado.RESERVADO) {
      throw new BadRequestException(
        'El alquiler debe estar en estado RESERVADO para entregar',
      );
    }

    // Validar que el alquiler esté completamente pagado
    const pagosPagados =
      alquiler.pagos?.filter((p) => p.estado_pago === 'PAGADO') || [];
    const totalPagado = pagosPagados.reduce(
      (sum, p) => sum + Number(p.monto),
      0,
    );
    if (Number(alquiler.monto_total) - totalPagado > 0.01) {
      throw new BadRequestException(
        'El cliente debe pagar el saldo restante antes de la entrega',
      );
    }

    // Crear inspección de entrega
    const inspeccion = this.inspeccionRepository.create({
      alquiler: { id } as Alquiler,
      inspector: { id: actor.id } as User,
      tipo_inspeccion: 'ENTREGA',
      kilometraje: dto.inspeccion.kilometraje,
      nivel_combustible: dto.inspeccion.nivel_combustible,
      tiene_llanta_repuesto: dto.inspeccion.tiene_llanta_repuesto ?? true,
      tiene_gata_herramientas: dto.inspeccion.tiene_gata_herramientas ?? true,
      tiene_triangulo_seguridad:
        dto.inspeccion.tiene_triangulo_seguridad ?? true,
      estado_carroceria: dto.inspeccion.estado_carroceria ?? 'SIN DAÑOS',
      estado_interior: dto.inspeccion.estado_interior ?? 'LIMPIO Y EN ORDEN',
      observaciones: dto.inspeccion.observaciones ?? null,
    });
    await this.inspeccionRepository.save(inspeccion);

    // Actualizar fechas: inicio = hora real de entrega, fin = inicio + días solicitados
    const ahora = new Date();
    alquiler.fecha_inicio_programada = ahora;
    alquiler.fecha_fin_programada = new Date(
      ahora.getTime() + alquiler.dias_solicitados * 24 * 60 * 60 * 1000,
    );

    alquiler.kilometraje_inicial = dto.inspeccion.kilometraje;
    alquiler.nivel_combustible_inicial = dto.inspeccion.nivel_combustible;
    alquiler.estado = AlquilerEstado.ENTREGADO_PROCESO;
    await this.alquilerRepository.save(alquiler);

    // Marcar vehículo como RENTADO al momento de la entrega
    await this.vehiculoRepository.update(alquiler.vehiculo_id, {
      estado: VehiculoEstado.RENTADO,
    });

    return this.findOne(id);
  }

  async devolver(id: string, dto: DevolverAlquilerDto, actor: AuthUser) {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes realizar devoluciones');
    }

    const alquiler = await this.findOne(id);

    if (alquiler.estado !== AlquilerEstado.ENTREGADO_PROCESO) {
      throw new BadRequestException(
        'El alquiler no está en estado ENTREGADO_PROCESO',
      );
    }

    // Crear inspección de devolución
    const inspeccion = this.inspeccionRepository.create({
      alquiler: { id } as Alquiler,
      inspector: { id: actor.id } as User,
      tipo_inspeccion: 'DEVOLUCION',
      kilometraje: dto.inspeccion.kilometraje,
      nivel_combustible: dto.inspeccion.nivel_combustible,
      tiene_llanta_repuesto: dto.inspeccion.tiene_llanta_repuesto ?? true,
      tiene_gata_herramientas: dto.inspeccion.tiene_gata_herramientas ?? true,
      tiene_triangulo_seguridad:
        dto.inspeccion.tiene_triangulo_seguridad ?? true,
      estado_carroceria: dto.inspeccion.estado_carroceria ?? 'SIN DAÑOS',
      estado_interior: dto.inspeccion.estado_interior ?? 'LIMPIO Y EN ORDEN',
      observaciones: dto.inspeccion.observaciones ?? null,
    });
    await this.inspeccionRepository.save(inspeccion);

    alquiler.kilometraje_final = dto.inspeccion.kilometraje;
    alquiler.nivel_combustible_final = dto.inspeccion.nivel_combustible;
    alquiler.fecha_retorno_real = new Date();

    alquiler.estado = AlquilerEstado.EN_REVISION;

    // Si hay daños reportados, crear las entradas
    if (dto.danos?.length) {
      for (const danoDto of dto.danos) {
        const dano = this.danoRepository.create({
          alquiler: { id } as Alquiler,
          descripcion: danoDto.descripcion,
          costo: danoDto.costo,
          foto_url: danoDto.foto_url ?? null,
          aprobado: false,
        });
        await this.danoRepository.save(dano);
      }
    }

    await this.alquilerRepository.save(alquiler);

    // Si hay daños, el vehículo pasa a INSPECCION, si no a LIMPIEZA
    if (dto.danos?.length) {
      await this.vehiculoRepository.update(alquiler.vehiculo_id, {
        estado: VehiculoEstado.INSPECCION,
      });
    } else {
      await this.vehiculoRepository.update(alquiler.vehiculo_id, {
        estado: VehiculoEstado.LIMPIEZA,
      });
    }

    return this.findOne(id);
  }

  async completarDevolucion(id: string, actor: AuthUser) {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes completar devoluciones');
    }

    const alquiler = await this.findOne(id);

    if (alquiler.estado !== AlquilerEstado.EN_REVISION) {
      throw new BadRequestException(
        'El alquiler debe estar en estado EN_REVISION',
      );
    }

    // Verificar que no queden pagos pendientes (penalidades por daños)
    const pagosPendientes = alquiler.pagos?.filter(
      (p) => p.estado_pago === 'PENDIENTE' && p.tipo_pago === 'PENALIDAD',
    );
    if (pagosPendientes?.length) {
      throw new BadRequestException(
        'Existen penalidades pendientes de pago. Deben ser liquidadas antes de completar la devolución.',
      );
    }

    alquiler.estado = AlquilerEstado.DEVUELTO_COMPLETADO;
    await this.alquilerRepository.save(alquiler);

    // Actualizar vehículo: kilometraje, sucursal, DISPONIBLE
    await this.vehiculoRepository.update(alquiler.vehiculo_id, {
      kilometraje: alquiler.kilometraje_final ?? alquiler.kilometraje_inicial,
      sucursal_actual: { id: alquiler.sucursal_devolucion_id },
      estado: VehiculoEstado.DISPONIBLE,
    });

    return this.findOne(id);
  }

  async anular(id: string, dto: AnularAlquilerDto, actor: AuthUser) {
    const alquiler = await this.findOne(id);

    const estadosAnulables = [
      AlquilerEstado.PENDIENTE_PAGO,
      AlquilerEstado.RESERVADO,
      AlquilerEstado.CONFIRMADO,
      AlquilerEstado.LISTO_ENTREGA,
    ];

    if (!estadosAnulables.includes(alquiler.estado)) {
      throw new BadRequestException(
        'No se puede anular un alquiler en este estado',
      );
    }

    if (actor.role === RolesEnum.CLIENTE && alquiler.cliente_id !== actor.id) {
      throw new ForbiddenException('No puedes anular este alquiler');
    }

    alquiler.estado = AlquilerEstado.CANCELADO;
    alquiler.observaciones = dto.motivo ?? alquiler.observaciones;
    await this.alquilerRepository.save(alquiler);

    // Devolver vehículo a DISPONIBLE al cancelar
    await this.vehiculoRepository.update(alquiler.vehiculo_id, {
      estado: VehiculoEstado.DISPONIBLE,
    });

    // Si tenía reserva pagada, reembolsar
    if (alquiler.pagos?.length) {
      for (const pago of alquiler.pagos) {
        if (pago.estado_pago === 'PAGADO' && pago.tipo_pago === 'RESERVA') {
          pago.estado_pago = 'REEMBOLSADO';
          await this.pagoRepository.save(pago);
        }
      }
    }

    return this.findOne(id);
  }

  // ── Auto-cancelar reservas no recogidas (no-show) ──────────────

  async revisarVencidas(): Promise<number> {
    const ahora = new Date();
    const vencidas = await this.alquilerRepository
      .createQueryBuilder('a')
      .where('a.estado = :estado', { estado: AlquilerEstado.RESERVADO })
      .andWhere('a.fecha_inicio_programada < :ahora', { ahora })
      .getMany();

    for (const alquiler of vencidas) {
      alquiler.estado = AlquilerEstado.INCUMPLIDO;
      await this.alquilerRepository.save(alquiler);
      // Devolver vehículo a disponible
      await this.vehiculoRepository.update(alquiler.vehiculo_id, {
        estado: VehiculoEstado.DISPONIBLE,
      });
    }
    return vencidas.length;
  }
}
