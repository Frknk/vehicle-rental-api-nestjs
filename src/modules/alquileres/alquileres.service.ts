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
import { PenalidadAlquiler } from 'src/modules/penalidades/entities/penalidad-alquiler.entity';
import { PenalidadesService } from 'src/modules/penalidades/penalidades.service';
import {
  applyTimeToDateOnly,
  getPeruvianNow,
} from 'src/common/helpers/date-utils';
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

const ACCESORIOS_POR_DEFECTO = [
  'Llanta de repuesto',
  'Gata y herramientas',
  'Triángulo de seguridad',
];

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

    @InjectRepository(PenalidadAlquiler)
    private readonly penalidadRepository: Repository<PenalidadAlquiler>,

    @InjectRepository(DocumentoUsuario)
    private readonly docsRepository: Repository<DocumentoUsuario>,

    private readonly dataSource: DataSource,
    private readonly fleetScope: FleetScopeService,
    private readonly accessScope: AccessScopeService,
    private readonly penalidadesService: PenalidadesService,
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

    const bloqueado = await this.clienteBloqueadoRepository.findOne({
      where: { cliente_id: clienteId, esta_activo: true },
    });
    if (bloqueado) {
      throw new ForbiddenException(
        'No puedes realizar reservas porque has sido bloqueado. Motivo: ' +
          bloqueado.motivo,
      );
    }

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

    const ahora = getPeruvianNow();
    const inicio = new Date(ahora.getTime() + 60 * 60 * 1000);

    const origenInicio = dto.fecha_inicio_programada
      ? new Date(dto.fecha_inicio_programada)
      : inicio;
    const origenFin = applyTimeToDateOnly(
      new Date(dto.fecha_fin_programada),
      origenInicio,
    );
    const diffMs = Math.max(0, origenFin.getTime() - origenInicio.getTime());
    const dias = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    if (dias < 1) {
      throw new BadRequestException(
        'El alquiler mínimo es de 24 horas (1 día completo)',
      );
    }
    if (dias > 30) {
      throw new BadRequestException('El alquiler máximo es de 30 días');
    }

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
        fecha_reserva: getPeruvianNow(),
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
        const deposito = Number(total) * 0.3;
        const pago = this.pagoRepository.create({
          alquiler: { id: saved.id } as Alquiler,
          monto: deposito,
          metodo_pago: dto.metodo_pago,
          estado_pago: 'PAGADO',
          tipo_pago: 'RESERVA',
          transaccion_referencia: dto.transaccion_referencia ?? null,
          fecha_pago: getPeruvianNow(),
        });
        await queryRunner.manager.save(pago);
      } else {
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
      fecha_pago: getPeruvianNow(),
    });
    await this.pagoRepository.save(pago);

    alquiler.estado = AlquilerEstado.RESERVADO;
    await this.alquilerRepository.save(alquiler);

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
      fecha_pago: getPeruvianNow(),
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
        inspecciones: { inspector: true, accesorios: true, fotos: true },
        incidencias: { usuario: true },
        danos: true,
        calificaciones: true,
        penalidades: true,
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
        penalidades: true,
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

    const accesoriosEntrega =
      dto.inspeccion.accesorios && dto.inspeccion.accesorios.length > 0
        ? dto.inspeccion.accesorios
        : ACCESORIOS_POR_DEFECTO.map((nombre) => ({
            nombre_accesorio: nombre,
            presente: true,
          }));

    const inspeccion = this.inspeccionRepository.create({
      alquiler: { id } as Alquiler,
      inspector: { id: actor.id } as User,
      tipo_inspeccion: 'ENTREGA',
      kilometraje: dto.inspeccion.kilometraje,
      nivel_combustible: dto.inspeccion.nivel_combustible,
      estado_carroceria: dto.inspeccion.estado_carroceria ?? 'SIN DAÑOS',
      estado_interior: dto.inspeccion.estado_interior ?? 'LIMPIO Y EN ORDEN',
      observaciones: dto.inspeccion.observaciones ?? null,
      accesorios: accesoriosEntrega.map((a: any) => ({
        nombre_accesorio: a.nombre_accesorio,
        presente: a.presente ?? true,
        observacion: a.observacion ?? null,
      })) as any,
      fotos: (dto.inspeccion.fotos ?? []).map((f: any) => ({
        tipo_foto: f.tipo_foto,
        url: f.url,
      })) as any,
    } as unknown as Inspeccion);
    await this.inspeccionRepository.save(inspeccion);

    const ahora = getPeruvianNow();
    alquiler.fecha_inicio_programada = ahora;
    alquiler.fecha_fin_programada = new Date(
      ahora.getTime() + alquiler.dias_solicitados * 24 * 60 * 60 * 1000,
    );

    alquiler.kilometraje_inicial = dto.inspeccion.kilometraje;
    alquiler.nivel_combustible_inicial = dto.inspeccion.nivel_combustible;
    alquiler.estado = AlquilerEstado.ENTREGADO_PROCESO;
    await this.alquilerRepository.save(alquiler);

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

    const accesoriosDevolucion =
      dto.inspeccion.accesorios && dto.inspeccion.accesorios.length > 0
        ? dto.inspeccion.accesorios
        : ACCESORIOS_POR_DEFECTO.map((nombre) => ({
            nombre_accesorio: nombre,
            presente: true,
          }));

    const inspeccion = this.inspeccionRepository.create({
      alquiler: { id } as Alquiler,
      inspector: { id: actor.id } as User,
      tipo_inspeccion: 'DEVOLUCION',
      kilometraje: dto.inspeccion.kilometraje,
      nivel_combustible: dto.inspeccion.nivel_combustible,
      estado_carroceria: dto.inspeccion.estado_carroceria ?? 'SIN DAÑOS',
      estado_interior: dto.inspeccion.estado_interior ?? 'LIMPIO Y EN ORDEN',
      observaciones: dto.inspeccion.observaciones ?? null,
      accesorios: accesoriosDevolucion.map((a: any) => ({
        nombre_accesorio: a.nombre_accesorio,
        presente: a.presente ?? true,
        observacion: a.observacion ?? null,
      })) as any,
      fotos: (dto.inspeccion.fotos ?? []).map((f: any) => ({
        tipo_foto: f.tipo_foto,
        url: f.url,
      })) as any,
    } as unknown as Inspeccion);
    await this.inspeccionRepository.save(inspeccion);

    alquiler.kilometraje_final = dto.inspeccion.kilometraje;
    alquiler.nivel_combustible_final = dto.inspeccion.nivel_combustible;
    alquiler.fecha_retorno_real = getPeruvianNow();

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

    const inspeccionEntrega = alquiler.inspecciones?.find(
      (i) => i.tipo_inspeccion === 'ENTREGA',
    );
    const inspeccionDevolucion = (await this.inspeccionRepository.findOne({
      where: { alquiler_id: id, tipo_inspeccion: 'DEVOLUCION' },
      relations: { accesorios: true },
      order: { fecha_inspeccion: 'DESC' },
    }))!;

    try {
      await this.generarPenalidades(
        id,
        inspeccionEntrega!,
        inspeccionDevolucion,
      );
    } catch {
      // Penalty generation is best-effort
    }

    if (dto.danos?.length) {
      await this.vehiculoRepository.update(alquiler.vehiculo_id, {
        estado: VehiculoEstado.INSPECCION,
      });
    } else {
      await this.vehiculoRepository.update(alquiler.vehiculo_id, {
        estado: VehiculoEstado.LIMPIEZA,
      });
    }

    alquiler.estado = AlquilerEstado.EN_REVISION;
    await this.alquilerRepository.save(alquiler);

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

    const penalidadesPendientes = alquiler.penalidades?.filter(
      (p) => p.estado === 'PENDIENTE',
    );
    if (penalidadesPendientes?.length) {
      throw new BadRequestException(
        'Existen penalidades pendientes de pago. Deben ser liquidadas antes de completar la devolución.',
      );
    }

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

    await this.vehiculoRepository.update(alquiler.vehiculo_id, {
      estado: VehiculoEstado.DISPONIBLE,
    });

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

  async getReporteDevolucion(id: string) {
    const alquiler = await this.findOne(id);

    const inspeccionEntrega = alquiler.inspecciones?.find(
      (i) => i.tipo_inspeccion === 'ENTREGA',
    );
    const inspeccionDevolucion = alquiler.inspecciones?.find(
      (i) => i.tipo_inspeccion === 'DEVOLUCION',
    );

    let comparacion: any = null;
    if (inspeccionEntrega && inspeccionDevolucion) {
      const accesoriosFaltantes: {
        nombre: string;
        estabaPresente: boolean;
        estaPresente: boolean;
      }[] = [];

      for (const accEntrega of inspeccionEntrega.accesorios ?? []) {
        const accDevolucion = inspeccionDevolucion.accesorios?.find(
          (a) => a.nombre_accesorio === accEntrega.nombre_accesorio,
        );
        if (accDevolucion && accEntrega.presente && !accDevolucion.presente) {
          accesoriosFaltantes.push({
            nombre: accEntrega.nombre_accesorio,
            estabaPresente: accEntrega.presente,
            estaPresente: accDevolucion.presente,
          });
        }
      }

      const kmRecorridos =
        inspeccionDevolucion.kilometraje - inspeccionEntrega.kilometraje;
      const combustibleEntrega = this.parseCombustible(
        inspeccionEntrega.nivel_combustible,
      );
      const combustibleDevolucion = this.parseCombustible(
        inspeccionDevolucion.nivel_combustible,
      );
      const diferenciaCombustible = combustibleEntrega - combustibleDevolucion;

      comparacion = {
        km_entrega: inspeccionEntrega.kilometraje,
        km_devolucion: inspeccionDevolucion.kilometraje,
        km_recorridos: Math.max(0, kmRecorridos),
        combustible_entrega: inspeccionEntrega.nivel_combustible,
        combustible_devolucion: inspeccionDevolucion.nivel_combustible,
        combustible_entrega_porcentaje: combustibleEntrega,
        combustible_devolucion_porcentaje: combustibleDevolucion,
        diferencia_combustible_porcentaje: Math.max(0, diferenciaCombustible),
        accesorios_faltantes: accesoriosFaltantes,
      };
    }

    const totalPenalidades = (alquiler.penalidades ?? []).reduce(
      (sum, p) => sum + Number(p.monto),
      0,
    );
    const totalDanos = (alquiler.danos ?? []).reduce(
      (sum, d) => sum + Number(d.costo),
      0,
    );

    return {
      alquiler: {
        id: alquiler.id,
        cliente: alquiler.cliente,
        vehiculo: alquiler.vehiculo,
        estado: alquiler.estado,
        fecha_inicio_programada: alquiler.fecha_inicio_programada,
        fecha_fin_programada: alquiler.fecha_fin_programada,
        fecha_retorno_real: alquiler.fecha_retorno_real,
      },
      inspeccion_entrega: inspeccionEntrega ?? null,
      inspeccion_devolucion: inspeccionDevolucion ?? null,
      comparacion,
      penalidades: alquiler.penalidades ?? [],
      danos: alquiler.danos ?? [],
      totales: {
        total_penalidades: totalPenalidades,
        total_danos: totalDanos,
        gran_total: totalPenalidades + totalDanos,
      },
    };
  }

  async cobrarPenalidades(alquilerId: string, dto: { metodo_pago: string }) {
    const alquiler = await this.findOne(alquilerId);

    const penalidadesPendientes = alquiler.penalidades?.filter(
      (p) => p.estado === 'PENDIENTE',
    );
    if (!penalidadesPendientes?.length) {
      throw new BadRequestException('No hay penalidades pendientes');
    }

    const total = penalidadesPendientes.reduce(
      (sum, p) => sum + Number(p.monto),
      0,
    );

    const pago = this.pagoRepository.create({
      alquiler: { id: alquilerId } as Alquiler,
      monto: total,
      metodo_pago: dto.metodo_pago,
      estado_pago: 'PAGADO',
      tipo_pago: 'PENALIDAD',
      transaccion_referencia: null,
      fecha_pago: getPeruvianNow(),
    });
    await this.pagoRepository.save(pago);

    await this.penalidadRepository.update(
      { alquiler_id: alquilerId, estado: 'PENDIENTE' },
      { estado: 'PAGADO' },
    );

    return this.findOne(alquilerId);
  }

  // ── Penalidades automáticas ─────────────────────────────────────

  private async generarPenalidades(
    alquilerId: string,
    entrega: Inspeccion,
    devolucion: Inspeccion,
  ): Promise<PenalidadAlquiler[]> {
    const penalidades: PenalidadAlquiler[] = [];
    const configs = await this.penalidadesService.getConfiguraciones();

    const kmRecorridos = devolucion.kilometraje - entrega.kilometraje;
    if (kmRecorridos < 0) {
      penalidades.push({
        alquiler_id: alquilerId,
        tipo_penalidad: 'KM_EXCEDENTE',
        concepto: `Kilometraje devolución (${devolucion.kilometraje}) menor que entrega (${entrega.kilometraje}) — inconsistencia`,
        monto: 100,
        estado: 'PENDIENTE',
      } as PenalidadAlquiler);
    }

    const combustibleEntrega = this.parseCombustible(entrega.nivel_combustible);
    const combustibleDevolucion = this.parseCombustible(
      devolucion.nivel_combustible,
    );
    const diffCombustible = combustibleEntrega - combustibleDevolucion;

    if (diffCombustible > 0) {
      const configCombustible = configs.find(
        (c) => c.tipo_penalidad === 'COMBUSTIBLE',
      );
      if (configCombustible) {
        const unidadesFaltantes = Math.ceil(diffCombustible / 25);
        const monto = unidadesFaltantes * Number(configCombustible.monto);
        penalidades.push({
          alquiler_id: alquilerId,
          tipo_penalidad: 'COMBUSTIBLE',
          concepto: `Falta de combustible: se entregó con ${entrega.nivel_combustible} y devolvió con ${devolucion.nivel_combustible}`,
          monto,
          estado: 'PENDIENTE',
        } as PenalidadAlquiler);
      }
    }

    for (const accEntrega of entrega.accesorios ?? []) {
      if (!accEntrega.presente) continue;
      const accDevolucion = devolucion.accesorios?.find(
        (a) => a.nombre_accesorio === accEntrega.nombre_accesorio,
      );
      if (!accDevolucion || !accDevolucion.presente) {
        const configAcc = configs.find(
          (c) =>
            c.tipo_penalidad === 'ACCESORIO_FALTANTE' &&
            accEntrega.nombre_accesorio.includes(
              c.concepto
                .replace(' faltante', '')
                .replace('Llanta de repuesto', 'Llanta')
                .replace('Gata/herramientas', 'Gata')
                .replace('Triángulo de seguridad', 'Triángulo'),
            ),
        );
        const monto = configAcc
          ? Number(configAcc.monto)
          : accEntrega.nombre_accesorio.toLowerCase().includes('llanta')
            ? 250
            : accEntrega.nombre_accesorio.toLowerCase().includes('gata')
              ? 80
              : 60;

        penalidades.push({
          alquiler_id: alquilerId,
          tipo_penalidad: 'ACCESORIO_FALTANTE',
          concepto: `${accEntrega.nombre_accesorio} faltante en la devolución`,
          monto,
          estado: 'PENDIENTE',
        } as PenalidadAlquiler);
      }
    }

    for (const p of penalidades) {
      const saved = this.penalidadRepository.create(p);
      await this.penalidadRepository.save(saved);
    }

    return penalidades;
  }

  private parseCombustible(valor: string): number {
    if (!valor) return 0;
    const partes = valor.split('/');
    if (partes.length === 2) {
      const num = parseInt(partes[0], 10);
      const den = parseInt(partes[1], 10);
      if (den > 0) return (num / den) * 100;
    }
    const num = parseInt(valor.replace('%', ''), 10);
    return isNaN(num) ? 0 : num;
  }

  // ── Auto-cancelar reservas no recogidas (no-show) ──────────────

  async revisarVencidas(): Promise<number> {
    const ahora = getPeruvianNow();
    const vencidas = await this.alquilerRepository
      .createQueryBuilder('a')
      .where('a.estado = :estado', { estado: AlquilerEstado.RESERVADO })
      .andWhere('a.fecha_inicio_programada < :ahora', { ahora })
      .getMany();

    for (const alquiler of vencidas) {
      alquiler.estado = AlquilerEstado.INCUMPLIDO;
      await this.alquilerRepository.save(alquiler);
      await this.vehiculoRepository.update(alquiler.vehiculo_id, {
        estado: VehiculoEstado.DISPONIBLE,
      });
    }
    return vencidas.length;
  }
}
