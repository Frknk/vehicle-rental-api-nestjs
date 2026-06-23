import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
  Alquiler,
  AlquilerEstado,
} from 'src/database/entities/alquiler.entity';
import { HistorialEstadoAlquiler } from 'src/database/entities/historial-estado-alquiler.entity';
import { HistorialEstadoReserva } from 'src/database/entities/historial-estado-reserva.entity';
import { HistorialEstadoVehiculo } from 'src/database/entities/historial-estado-vehiculo.entity';
import { Entrega } from 'src/database/entities/entrega.entity';
import { EntregaFoto } from 'src/database/entities/entrega-foto.entity';
import { Devolucion } from 'src/database/entities/devolucion.entity';
import { DevolucionFoto } from 'src/database/entities/devolucion-foto.entity';
import { CargoAdicional } from 'src/database/entities/cargo-adicional.entity';
import { LiquidacionFinal } from 'src/database/entities/liquidacion-final.entity';
import { TareaOperativaVehiculo } from 'src/database/entities/tarea-operativa-vehiculo.entity';
import { VehiculoEstadoOperativo } from 'src/database/entities/vehiculo-estado-operativo.entity';
import { EmpleadoSucursal } from 'src/database/entities/empleado-sucursal.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { Reserva, ReservaEstado } from 'src/database/entities/reserva.entity';
import { CreateAlquilerDto } from './dto/create-alquiler.dto';
import { AlquileresQueryDto } from './dto/alquileres-query.dto';
import {
  EntregarAlquilerDto,
  DevolverAlquilerDto,
} from './dto/update-alquiler-estado.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { RolesEnum } from 'src/database/enums/roles.enum';
import { VehiculoEstado } from 'src/database/enums/vehiculo-estado.enum';
import { getPeruvianNow } from 'src/common/helpers/date-utils';

const TRANSITIONS: Record<AlquilerEstado, AlquilerEstado[]> = {
  [AlquilerEstado.PENDIENTE_ENTREGA]: [
    AlquilerEstado.EN_CURSO,
    AlquilerEstado.CANCELADO,
  ],
  [AlquilerEstado.EN_CURSO]: [
    AlquilerEstado.PENDIENTE_DEVOLUCION,
    AlquilerEstado.CANCELADO,
  ],
  [AlquilerEstado.PENDIENTE_DEVOLUCION]: [
    AlquilerEstado.PENDIENTE_LIQUIDACION,
    AlquilerEstado.CANCELADO,
  ],
  [AlquilerEstado.PENDIENTE_LIQUIDACION]: [
    AlquilerEstado.FINALIZADO,
    AlquilerEstado.CANCELADO,
  ],
  [AlquilerEstado.FINALIZADO]: [],
  [AlquilerEstado.CANCELADO]: [],
};

@Injectable()
export class AlquileresService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateAlquilerDto, actor: AuthUser) {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes crear alquileres');
    }

    const reserva = await this.dataSource.manager.findOne(Reserva, {
      where: { id: dto.reserva_id },
      relations: { vehiculo: true },
    });
    if (!reserva) throw new NotFoundException('Reserva no encontrada');

    const alquiler = this.dataSource.manager.create(Alquiler, {
      reserva: { id: reserva.id },
      estado: AlquilerEstado.PENDIENTE_ENTREGA,
    });
    const saved = await this.dataSource.manager.save(alquiler);

    const historial = this.dataSource.manager.create(HistorialEstadoAlquiler, {
      alquiler_id: saved.id,
      estado_anterior: null,
      estado_nuevo: AlquilerEstado.PENDIENTE_ENTREGA,
      motivo: 'Alquiler creado desde reserva',
      usuario_id: actor.id,
    });
    await this.dataSource.manager.save(historial);

    return this.findOne(saved.id);
  }

  async findAll(query: AlquileresQueryDto, actor: AuthUser) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const qb = this.dataSource.manager
      .createQueryBuilder(Alquiler, 'a')
      .leftJoinAndSelect('a.reserva', 'reserva')
      .leftJoinAndSelect('reserva.cliente', 'cliente')
      .leftJoinAndSelect('cliente.perfil', 'perfil')
      .leftJoinAndSelect('reserva.vehiculo', 'vehiculo')
      .leftJoinAndSelect('reserva.sucursal_recojo', 'sucursal_recojo')
      .leftJoinAndSelect('reserva.sucursal_devolucion', 'sucursal_devolucion')
      .leftJoinAndSelect('reserva.servicios', 'servicios')
      .leftJoinAndSelect('servicios.servicio', 'servicio')
      .leftJoinAndSelect('reserva.conductores', 'conductores')
      .leftJoinAndSelect('reserva.pagos', 'pagos')
      .orderBy('a.fecha_creacion', 'DESC');

    if (actor.role === RolesEnum.CLIENTE) {
      qb.andWhere('reserva.cliente_id = :clienteId', { clienteId: actor.id });
    }

    if (query?.estado) {
      qb.andWhere('a.estado = :estado', { estado: query.estado });
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: string, actor?: AuthUser) {
    const alquiler = await this.dataSource.manager.findOne(Alquiler, {
      where: { id },
      relations: {
        reserva: {
          cliente: { perfil: true },
          vehiculo: { categoria: true },
          sucursal_recojo: true,
          sucursal_devolucion: true,
          servicios: { servicio: true },
          conductores: true,
          pagos: true,
        },
      },
    });
    if (!alquiler) throw new NotFoundException('Alquiler no encontrado');

    if (
      actor &&
      actor.role === RolesEnum.CLIENTE &&
      alquiler.reserva.cliente_id !== actor.id
    ) {
      throw new ForbiddenException('No tienes acceso a este alquiler');
    }

    return alquiler;
  }

  async entregar(id: string, dto: EntregarAlquilerDto, actor: AuthUser) {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes realizar entregas');
    }

    // Validate employee belongs to sucursal_recojo (Plan §11)
    if (![RolesEnum.SUPER_ADMIN, RolesEnum.CLIENTE].includes(actor.role)) {
      const alquilerCheck = await this.dataSource.manager.findOne(Alquiler, {
        where: { id },
        relations: { reserva: { sucursal_recojo: true } },
      });
      if (alquilerCheck) {
        const asignacion = await this.dataSource.manager.findOne(
          EmpleadoSucursal,
          {
            where: {
              empleado_id: actor.id,
              sucursal_id: alquilerCheck.reserva.sucursal_recojo_id,
              esta_activo: true,
            },
          },
        );
        if (!asignacion) {
          throw new ForbiddenException('No perteneces a la sucursal de recojo');
        }
      }
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const manager = queryRunner.manager;

      const alquiler = await manager.findOne(Alquiler, {
        where: { id },
        relations: { reserva: { vehiculo: true } },
      });
      if (!alquiler) throw new NotFoundException('Alquiler no encontrado');

      this.assertTransition(alquiler.estado, AlquilerEstado.EN_CURSO);

      const reserva = alquiler.reserva;

      // 1. Create Entrega record (auto-populate from vehiculo if not provided)
      const vehiculoData = reserva.vehiculo;
      const kmInicial =
        dto.kilometraje_inicial || vehiculoData?.kilometraje || 0;
      const combInicial =
        dto.combustible_inicial_pct ||
        vehiculoData?.combustible_actual_pct ||
        100;
      const entrega = manager.create(Entrega, {
        alquiler_id: id,
        empleado_id: actor.id,
        kilometraje_inicial: kmInicial,
        combustible_inicial_pct: combInicial,
        observaciones: dto.observaciones ?? null,
        firma_cliente: dto.firma_cliente ?? false,
        firma_empleado: dto.firma_empleado ?? false,
      });
      const savedEntrega = await manager.save(entrega);

      // 2. Create EntregaFotos
      if (dto.fotos?.length) {
        for (const f of dto.fotos) {
          const foto = manager.create(EntregaFoto, {
            entrega_id: savedEntrega.id,
            tipo_foto: f.tipo_foto,
            url: f.url,
            nombre_archivo: f.url.split('/').pop() || null,
            mime_type: 'image/jpeg',
            foto: null,
            orden: 1,
          });
          await manager.save(foto);
        }
      }

      // 3. Update Alquiler state
      alquiler.estado = AlquilerEstado.EN_CURSO;
      alquiler.fecha_inicio_real = getPeruvianNow();
      await manager.save(alquiler);

      // 4. Update Reserva state → EN_CURSO
      const reservaEntity = await manager.findOne(Reserva, {
        where: { id: reserva.id },
      });
      if (reservaEntity) {
        reservaEntity.estado = ReservaEstado.EN_CURSO;
        await manager.save(reservaEntity);
      }

      // 5. Update Vehiculo state → EN_USO
      const vehiculo = await manager.findOne(Vehiculo, {
        where: { id: reserva.vehiculo_id },
      });
      if (vehiculo) {
        const estadoAnteriorVehiculo = vehiculo.estado;
        vehiculo.estado = VehiculoEstado.EN_USO;
        await manager.save(vehiculo);

        const histV = manager.create(HistorialEstadoVehiculo, {
          vehiculo_id: vehiculo.id,
          estado_anterior: estadoAnteriorVehiculo,
          estado_nuevo: VehiculoEstado.EN_USO,
          motivo: 'Entrega de vehículo al cliente',
          usuario_id: actor.id,
        });
        await manager.save(histV);
      }

      // 6. Historiales
      const histAlq = manager.create(HistorialEstadoAlquiler, {
        alquiler_id: id,
        estado_anterior: AlquilerEstado.PENDIENTE_ENTREGA,
        estado_nuevo: AlquilerEstado.EN_CURSO,
        motivo: 'Entrega de vehículo',
        usuario_id: actor.id,
      });
      await manager.save(histAlq);

      if (reservaEntity) {
        const histRes = manager.create(HistorialEstadoReserva, {
          reserva_id: reservaEntity.id,
          estado_anterior: reservaEntity.estado,
          estado_nuevo: ReservaEstado.EN_CURSO,
          motivo: 'Alquiler iniciado',
          usuario_id: actor.id,
        });
        await manager.save(histRes);
      }

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async devolver(id: string, dto: DevolverAlquilerDto, actor: AuthUser) {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes realizar devoluciones');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const manager = queryRunner.manager;

      const alquiler = await manager.findOne(Alquiler, {
        where: { id },
        relations: { reserva: true },
      });
      if (!alquiler) throw new NotFoundException('Alquiler no encontrado');

      this.assertTransition(
        alquiler.estado,
        AlquilerEstado.PENDIENTE_DEVOLUCION,
      );

      // 0. Validate kilometraje_final > kilometraje_inicial
      const entrega = await manager.findOne(Entrega, {
        where: { alquiler_id: id },
      });
      if (entrega && dto.kilometraje_final <= entrega.kilometraje_inicial) {
        throw new BadRequestException(
          `El kilometraje final (${dto.kilometraje_final}) debe ser mayor al kilometraje inicial (${entrega.kilometraje_inicial})`,
        );
      }

      // 1. Create Devolucion record
      const devolucion = manager.create(Devolucion, {
        alquiler_id: id,
        empleado_id: actor.id,
        kilometraje_final: dto.kilometraje_final,
        combustible_final_pct: dto.combustible_final_pct,
        limpio: dto.limpio ?? true,
        sin_danos_visibles: dto.sin_danos_visibles ?? true,
        llanta_repuesto: dto.llanta_repuesto ?? true,
        gata: dto.gata ?? true,
        llave_ruedas: dto.llave_ruedas ?? true,
        triangulo_seguridad: dto.triangulo_seguridad ?? true,
        extintor: dto.extintor ?? true,
        botiquin: dto.botiquin ?? true,
        danos_detectados: dto.danos_detectados ?? false,
        combustible_menor_detectado: dto.combustible_menor_detectado ?? false,
        requiere_limpieza: dto.requiere_limpieza ?? false,
        observaciones: dto.observaciones ?? null,
      });
      const savedDevolucion = await manager.save(devolucion);

      // 2. Create DevolucionFotos
      if (dto.fotos?.length) {
        for (const f of dto.fotos) {
          const foto = manager.create(DevolucionFoto, {
            devolucion_id: savedDevolucion.id,
            tipo_foto: f.tipo_foto,
            url: f.url,
            nombre_archivo: f.url.split('/').pop() || null,
            mime_type: 'image/jpeg',
            foto: null,
            orden: 1,
          });
          await manager.save(foto);
        }
      }

      // 3. Update Alquiler state
      alquiler.estado = AlquilerEstado.PENDIENTE_DEVOLUCION;
      alquiler.fecha_fin_real = getPeruvianNow();
      await manager.save(alquiler);

      // 4. Historial
      const histAlq = manager.create(HistorialEstadoAlquiler, {
        alquiler_id: id,
        estado_anterior: AlquilerEstado.EN_CURSO,
        estado_nuevo: AlquilerEstado.PENDIENTE_DEVOLUCION,
        motivo: 'Devolución de vehículo registrada',
        usuario_id: actor.id,
      });
      await manager.save(histAlq);

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async prepararLiquidacion(id: string, actor: AuthUser) {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes liquidar alquileres');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const manager = queryRunner.manager;

      const alquiler = await manager.findOne(Alquiler, {
        where: { id },
        relations: {
          reserva: { vehiculo: { categoria: true }, pagos: true },
        },
      });
      if (!alquiler) throw new NotFoundException('Alquiler no encontrado');

      this.assertTransition(
        alquiler.estado,
        AlquilerEstado.PENDIENTE_LIQUIDACION,
      );

      const reserva = alquiler.reserva;

      // 1. Find Devolucion
      const devolucion = await manager.findOne(Devolucion, {
        where: { alquiler_id: id },
      });

      // 2. Find Entrega (to compare km and fuel)
      const entrega = await manager.findOne(Entrega, {
        where: { alquiler_id: id },
      });

      // 3. Auto-create cargos based on devolucion data and include manual cargos.
      const existingCargos = await manager.find(CargoAdicional, {
        where: { alquiler_id: id },
      });
      let montoCargos = existingCargos
        .filter((cargo) => cargo.estado !== 'ANULADO')
        .reduce((sum, cargo) => sum + Number(cargo.monto), 0);

      if (devolucion && entrega) {
        // Cargo por combustible
        if (
          devolucion.combustible_menor_detectado ||
          devolucion.combustible_final_pct < entrega.combustible_inicial_pct
        ) {
          const diff =
            entrega.combustible_inicial_pct - devolucion.combustible_final_pct;
          const montoCombustible = Math.round((diff / 100) * 60 * 100) / 100;
          const cargoCombustible = manager.create(CargoAdicional, {
            alquiler_id: id,
            devolucion_id: devolucion.id,
            tipo_cargo: 'COMBUSTIBLE',
            descripcion: `Combustible devuelto por debajo del nivel inicial (${devolucion.combustible_final_pct}% vs ${entrega.combustible_inicial_pct}%)`,
            cantidad: 1,
            precio_unitario: montoCombustible,
            monto: montoCombustible,
            estado: 'PENDIENTE',
          });
          await manager.save(cargoCombustible);
          montoCargos += montoCombustible;
        }

        // Cargo por daños
        const hasManualDanoCargo = existingCargos.some(
          (cargo) => cargo.tipo_cargo === 'DANO' && cargo.estado !== 'ANULADO',
        );
        if (devolucion.danos_detectados && !hasManualDanoCargo) {
          const cargoDano = manager.create(CargoAdicional, {
            alquiler_id: id,
            devolucion_id: devolucion.id,
            tipo_cargo: 'DANO',
            descripcion:
              devolucion.observaciones || 'Daños detectados en devolución',
            cantidad: 1,
            precio_unitario: 0,
            monto: 0,
            estado: 'PENDIENTE',
          });
          await manager.save(cargoDano);
        }

        // Cargo por limpieza
        if (devolucion.requiere_limpieza) {
          const cargoLimpieza = manager.create(CargoAdicional, {
            alquiler_id: id,
            devolucion_id: devolucion.id,
            tipo_cargo: 'LIMPIEZA',
            descripcion: 'Limpieza profunda requerida',
            cantidad: 1,
            precio_unitario: 50,
            monto: 50,
            estado: 'PENDIENTE',
          });
          await manager.save(cargoLimpieza);
          montoCargos += 50;
        }

        // Cargo por km extra
        if (reserva.dias_solicitados && reserva.vehiculo?.categoria) {
          const categoria = reserva.vehiculo.categoria;

          const kmIncluidosPorDia = Number(
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            (categoria as any).km_incluidos_por_dia || 200,
          );
          const tarifaKmExtra = Number(
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            (categoria as any).tarifa_km_extra || 1.5,
          );
          const kmUsados =
            devolucion.kilometraje_final - entrega.kilometraje_inicial;
          const kmIncluidos = reserva.dias_solicitados * kmIncluidosPorDia;
          const kmExtra = kmUsados - kmIncluidos;

          if (kmExtra > 0) {
            const montoKmExtra =
              Math.round(kmExtra * tarifaKmExtra * 100) / 100;
            const cargoKm = manager.create(CargoAdicional, {
              alquiler_id: id,
              devolucion_id: devolucion.id,
              tipo_cargo: 'KM_EXTRA',
              descripcion: `Exceso de ${kmExtra} km (${kmUsados} usados - ${kmIncluidos} incluidos)`,
              cantidad: kmExtra,
              precio_unitario: tarifaKmExtra,
              monto: montoKmExtra,
              estado: 'PENDIENTE',
            });
            await manager.save(cargoKm);
            montoCargos += montoKmExtra;
          }
        }
      }

      // 4. Calculate total paid from confirmed reservation payments.
      const totalPagado = (reserva.pagos ?? [])
        .filter((p) => ['PAGADO', 'CONFIRMADO'].includes(p.estado_pago))
        .reduce((sum, p) => sum + Number(p.monto), 0);

      // 5. Create LiquidacionFinal
      const montoTotalReserva = Number(reserva.monto_total_estimado);
      const saldoFinal = Math.max(
        0,
        montoTotalReserva + montoCargos - totalPagado,
      );

      const liquidacion = manager.create(LiquidacionFinal, {
        alquiler_id: id,
        reserva_id: reserva.id,
        monto_total_reserva: montoTotalReserva,
        monto_cargos_adicionales: montoCargos,
        monto_pagado_total: totalPagado,
        saldo_final: saldoFinal,
        estado: saldoFinal > 0 ? 'PENDIENTE' : 'SIN_SALDO',
      });
      await manager.save(liquidacion);

      // 6. Update Alquiler state
      alquiler.estado = AlquilerEstado.PENDIENTE_LIQUIDACION;
      await manager.save(alquiler);

      // 7. Update Reserva state
      const reservaEntity = await manager.findOne(Reserva, {
        where: { id: reserva.id },
      });
      if (reservaEntity) {
        reservaEntity.estado = ReservaEstado.PENDIENTE_LIQUIDACION;
        await manager.save(reservaEntity);
      }

      // 8. Update Vehiculo → EN_REVISION
      const vehiculo = await manager.findOne(Vehiculo, {
        where: { id: reserva.vehiculo_id },
      });
      const estadoVehiculoAnterior = vehiculo?.estado;
      if (vehiculo) {
        vehiculo.estado = VehiculoEstado.EN_REVISION;
        await manager.save(vehiculo);
      }

      // 9. Historiales
      const histAlq = manager.create(HistorialEstadoAlquiler, {
        alquiler_id: id,
        estado_anterior: AlquilerEstado.PENDIENTE_DEVOLUCION,
        estado_nuevo: AlquilerEstado.PENDIENTE_LIQUIDACION,
        motivo: 'Liquidación preparada',
        usuario_id: actor.id,
      });
      await manager.save(histAlq);

      if (reservaEntity) {
        const histRes = manager.create(HistorialEstadoReserva, {
          reserva_id: reservaEntity.id,
          estado_anterior: ReservaEstado.EN_CURSO,
          estado_nuevo: ReservaEstado.PENDIENTE_LIQUIDACION,
          motivo: 'Liquidación preparada',
          usuario_id: actor.id,
        });
        await manager.save(histRes);
      }

      if (vehiculo && estadoVehiculoAnterior) {
        const histV = manager.create(HistorialEstadoVehiculo, {
          vehiculo_id: vehiculo.id,
          estado_anterior: estadoVehiculoAnterior,
          estado_nuevo: VehiculoEstado.EN_REVISION,
          motivo: 'Vehículo devuelto, pendiente de liquidación',
          usuario_id: actor.id,
        });
        await manager.save(histV);
      }

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async finalizar(id: string, actor: AuthUser) {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes finalizar alquileres');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const manager = queryRunner.manager;

      const alquiler = await manager.findOne(Alquiler, {
        where: { id },
        relations: { reserva: true },
      });
      if (!alquiler) throw new NotFoundException('Alquiler no encontrado');

      this.assertTransition(alquiler.estado, AlquilerEstado.FINALIZADO);

      const reserva = alquiler.reserva;

      // 1. Find Devolucion for final km/fuel
      const devolucion = await manager.findOne(Devolucion, {
        where: { alquiler_id: id },
      });

      const liquidacion = await manager.findOne(LiquidacionFinal, {
        where: { alquiler_id: id },
      });
      if (
        liquidacion &&
        liquidacion.estado === 'PENDIENTE' &&
        Number(liquidacion.saldo_final) > 0
      ) {
        throw new BadRequestException(
          'No se puede finalizar con saldo de liquidación pendiente',
        );
      }

      // 2. Update Alquiler
      alquiler.estado = AlquilerEstado.FINALIZADO;
      if (!alquiler.fecha_fin_real) {
        alquiler.fecha_fin_real = getPeruvianNow();
      }
      await manager.save(alquiler);

      // 3. Update Reserva → FINALIZADA
      const reservaEntity = await manager.findOne(Reserva, {
        where: { id: reserva.id },
      });
      if (reservaEntity) {
        reservaEntity.estado = ReservaEstado.FINALIZADA;
        await manager.save(reservaEntity);
      }

      // 4. Update Vehiculo
      const vehiculo = await manager.findOne(Vehiculo, {
        where: { id: reserva.vehiculo_id },
      });
      if (vehiculo) {
        if (devolucion) {
          vehiculo.kilometraje = devolucion.kilometraje_final;
          vehiculo.combustible_actual_pct = devolucion.combustible_final_pct;
        }

        // 4a. Conditional final vehicle estado (Plan §35)
        const estaLimpio = devolucion?.limpio !== false;
        const sinDanos = devolucion?.sin_danos_visibles !== false;
        const sinLimpiezaPendiente = !devolucion?.requiere_limpieza;
        const sinDanosDetectados = !devolucion?.danos_detectados;

        let nuevoEstadoVehiculo: VehiculoEstado;
        const estadoVehiculoAnterior = vehiculo.estado;

        if (
          estaLimpio &&
          sinDanos &&
          sinLimpiezaPendiente &&
          sinDanosDetectados
        ) {
          nuevoEstadoVehiculo = VehiculoEstado.DISPONIBLE;
        } else if (devolucion?.danos_detectados) {
          nuevoEstadoVehiculo = VehiculoEstado.MANTENIMIENTO;
        } else {
          nuevoEstadoVehiculo = VehiculoEstado.EN_REVISION;
        }

        vehiculo.estado = nuevoEstadoVehiculo;
        await manager.save(vehiculo);

        // Final vehiculo historial (Plan §37)
        if (estadoVehiculoAnterior !== nuevoEstadoVehiculo) {
          const histV = manager.create(HistorialEstadoVehiculo, {
            vehiculo_id: vehiculo.id,
            estado_anterior: estadoVehiculoAnterior,
            estado_nuevo: nuevoEstadoVehiculo,
            motivo:
              nuevoEstadoVehiculo === VehiculoEstado.DISPONIBLE
                ? 'Vehículo listo para nuevo alquiler'
                : nuevoEstadoVehiculo === VehiculoEstado.MANTENIMIENTO
                  ? 'Vehículo requiere mantenimiento'
                  : 'Vehículo pendiente de revisión',
            usuario_id: actor.id,
          });
          await manager.save(histV);
        }
      }

      // 4b. Update vehiculo_estado_operativo (Plan §35)
      if (devolucion) {
        const existingOp = await manager.findOne(VehiculoEstadoOperativo, {
          where: { vehiculo_id: reserva.vehiculo_id },
        });
        const opData = {
          limpio: devolucion.limpio,
          sin_danos_visibles: devolucion.sin_danos_visibles,
          llanta_repuesto: devolucion.llanta_repuesto,
          gata: devolucion.gata,
          llave_ruedas: devolucion.llave_ruedas,
          triangulo_seguridad: devolucion.triangulo_seguridad,
          extintor: devolucion.extintor,
          botiquin: devolucion.botiquin,
          tanque_combustible:
            devolucion.combustible_final_pct >= 75
              ? 'COMPLETO'
              : devolucion.combustible_final_pct >= 50
                ? 'MEDIO'
                : devolucion.combustible_final_pct >= 25
                  ? 'BAJO'
                  : 'VACIO',
          fecha_actualizacion: getPeruvianNow(),
        };
        if (existingOp) {
          Object.assign(existingOp, opData);
          await manager.save(existingOp);
        } else if (vehiculo) {
          const nuevoOp = manager.create(VehiculoEstadoOperativo, {
            vehiculo_id: vehiculo.id,
            ...opData,
          });
          await manager.save(nuevoOp);
        }
      }

      // 5. Create tareas_operativas (Plan §36)
      if (vehiculo && devolucion) {
        const now = getPeruvianNow();
        if (devolucion.requiere_limpieza) {
          const tarea = manager.create(TareaOperativaVehiculo, {
            vehiculo_id: vehiculo.id,
            alquiler_id: id,
            sucursal_id: reserva.sucursal_devolucion_id,
            tipo_tarea: 'LIMPIEZA',
            descripcion: 'Limpieza posterior a devolución',
            estado: 'PENDIENTE',
            fecha_programada: now,
          });
          await manager.save(tarea);
        }
        if (devolucion.danos_detectados) {
          const tarea = manager.create(TareaOperativaVehiculo, {
            vehiculo_id: vehiculo.id,
            alquiler_id: id,
            sucursal_id: reserva.sucursal_devolucion_id,
            tipo_tarea: 'MANTENIMIENTO',
            descripcion: 'Revisar daño reportado en devolución',
            estado: 'PENDIENTE',
            fecha_programada: now,
          });
          await manager.save(tarea);
        }
      }

      // 6. Update LiquidacionFinal if exists and is PENDIENTE
      if (liquidacion && liquidacion.estado === 'PENDIENTE') {
        liquidacion.estado = 'SIN_SALDO';
        await manager.save(liquidacion);
      }

      // 7. Historiales
      const histAlq = manager.create(HistorialEstadoAlquiler, {
        alquiler_id: id,
        estado_anterior: AlquilerEstado.PENDIENTE_LIQUIDACION,
        estado_nuevo: AlquilerEstado.FINALIZADO,
        motivo: 'Alquiler finalizado',
        usuario_id: actor.id,
      });
      await manager.save(histAlq);

      if (reservaEntity) {
        const histRes = manager.create(HistorialEstadoReserva, {
          reserva_id: reservaEntity.id,
          estado_anterior: reservaEntity.estado,
          estado_nuevo: ReservaEstado.FINALIZADA,
          motivo: 'Alquiler finalizado',
          usuario_id: actor.id,
        });
        await manager.save(histRes);
      }

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async cancelar(id: string, actor: AuthUser, motivo?: string) {
    const alquiler = await this.findOne(id, actor);

    this.assertTransition(alquiler.estado, AlquilerEstado.CANCELADO);

    if (
      actor.role === RolesEnum.CLIENTE &&
      alquiler.reserva.cliente_id !== actor.id
    ) {
      throw new ForbiddenException('No puedes cancelar este alquiler');
    }

    const estadoAnterior = alquiler.estado;
    alquiler.estado = AlquilerEstado.CANCELADO;
    await this.dataSource.manager.save(alquiler);

    const historial = this.dataSource.manager.create(HistorialEstadoAlquiler, {
      alquiler_id: id,
      estado_anterior: estadoAnterior,
      estado_nuevo: AlquilerEstado.CANCELADO,
      motivo: motivo ?? 'Cancelado',
      usuario_id: actor.id,
    });
    await this.dataSource.manager.save(historial);

    return this.findOne(id);
  }

  private assertTransition(
    current: AlquilerEstado,
    target: AlquilerEstado,
  ): void {
    const allowed = TRANSITIONS[current];
    if (!allowed?.includes(target)) {
      throw new BadRequestException(
        `No se puede pasar de ${current} a ${target}`,
      );
    }
  }
}
