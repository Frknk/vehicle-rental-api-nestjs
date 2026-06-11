import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { EmpleadoSucursal } from 'src/modules/sucursales/entities/empleado-sucursal.entity';
import { Alquiler } from 'src/modules/alquileres/entities/alquiler.entity';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { AccessScopeService } from './access-scope.service';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';

@Injectable()
export class FleetScopeService {
  constructor(
    @InjectRepository(Sucursal)
    private readonly sucursalRepository: Repository<Sucursal>,

    @InjectRepository(Vehiculo)
    private readonly vehiculoRepository: Repository<Vehiculo>,

    @InjectRepository(EmpleadoSucursal)
    private readonly empleadoSucursalRepository: Repository<EmpleadoSucursal>,

    private readonly accessScope: AccessScopeService,
  ) {}

  requireSucursalAsignada(actor: AuthUser): string {
    if (actor.sucursalIds?.length) {
      return actor.sucursalIds[0];
    }
    if (!actor.sucursalId) {
      throw new ForbiddenException(
        'Debes tener una sucursal asignada en tu perfil',
      );
    }
    return actor.sucursalId;
  }

  async findSucursalOrFail(id: string): Promise<Sucursal> {
    const row = await this.sucursalRepository.findOne({
      where: { id },
      relations: { empresa: true },
    });
    return this.accessScope.ensureFound(
      row,
      `Sucursal con ID ${id} no encontrada`,
    );
  }

  async findVehiculoOrFail(id: string): Promise<Vehiculo> {
    const row = await this.vehiculoRepository.findOne({
      where: { id },
      relations: {
        categoria: true,
        sucursal_actual: { empresa: true },
      },
    });
    return this.accessScope.ensureFound(
      row,
      `Vehículo con ID ${id} no encontrado`,
    );
  }

  assertSucursalReadable(
    actor: AuthUser | null | undefined,
    sucursal: Sucursal,
  ): void {
    if (!actor || actor.role === RolesEnum.CLIENTE) return;
    if (this.accessScope.isSuperAdmin(actor)) return;

    const empresaId = sucursal.empresa_id ?? sucursal.empresa?.id;
    if (!empresaId) {
      throw new ForbiddenException('Sucursal sin empresa asociada');
    }

    if (actor.role === RolesEnum.ADMIN || actor.role === RolesEnum.EMPLEADO) {
      if (actor.role === RolesEnum.ADMIN && actor.empresaId === empresaId)
        return;
      if (actor.role === RolesEnum.EMPLEADO) {
        const assignedIds = actor.sucursalIds ?? [];
        if (assignedIds.includes(sucursal.id)) return;
      }
    }

    throw new ForbiddenException('No tienes acceso a esta sucursal');
  }

  assertSucursalWritable(actor: AuthUser, sucursal: Sucursal): void {
    if (this.accessScope.isSuperAdmin(actor)) return;

    const empresaId = sucursal.empresa_id ?? sucursal.empresa?.id;

    if (actor.role === RolesEnum.ADMIN && actor.empresaId === empresaId) {
      return;
    }

    throw new ForbiddenException('No puedes gestionar esta sucursal');
  }

  assertVehiculoReadable(
    actor: AuthUser | null | undefined,
    vehiculo: Vehiculo,
  ): void {
    if (!actor || actor.role === RolesEnum.CLIENTE) return;
    if (this.accessScope.isSuperAdmin(actor)) return;

    const sucursal = vehiculo.sucursal_actual;
    const empresaId = sucursal?.empresa_id ?? sucursal?.empresa?.id ?? null;

    if (actor.role === RolesEnum.ADMIN) {
      if (actor.empresaId && actor.empresaId === empresaId) return;
      throw new ForbiddenException('No tienes acceso a este vehículo');
    }

    if (actor.role === RolesEnum.EMPLEADO) {
      const sucursalId = vehiculo.sucursal_actual_id ?? sucursal?.id;
      const assignedIds = actor.sucursalIds ?? [];
      if (
        assignedIds.length &&
        sucursalId &&
        assignedIds.includes(sucursalId)
      ) {
        if (vehiculo.estado === 'DISPONIBLE') return;
        throw new ForbiddenException(
          'Solo puedes ver vehículos disponibles en tus sucursales',
        );
      }
      throw new ForbiddenException(
        'Solo puedes ver vehículos de tus sucursales asignadas',
      );
    }

    throw new ForbiddenException('No tienes acceso a este vehículo');
  }

  assertVehiculoWritable(actor: AuthUser, vehiculo: Vehiculo): void {
    if (this.accessScope.isSuperAdmin(actor)) return;

    const empresaId =
      vehiculo.sucursal_actual?.empresa_id ??
      vehiculo.sucursal_actual?.empresa?.id;

    if (actor.role === RolesEnum.ADMIN && actor.empresaId === empresaId) {
      return;
    }

    throw new ForbiddenException('No puedes gestionar este vehículo');
  }

  assertCanManageCategorias(actor: AuthUser): void {
    if (!this.accessScope.isSuperAdmin(actor)) {
      throw new ForbiddenException(
        'Solo el super administrador puede gestionar categorías de vehículos',
      );
    }
  }

  /** Resuelve sucursal y valida que pertenezca a la empresa del actor (si aplica). */
  async resolveSucursalForActor(
    actor: AuthUser,
    sucursalId: string,
  ): Promise<Sucursal> {
    const sucursal = await this.findSucursalOrFail(sucursalId);
    this.assertSucursalReadable(actor, sucursal);

    if (!this.accessScope.isSuperAdmin(actor)) {
      const empresaId = this.accessScope.requireEmpresaAsignada(actor);
      if (sucursal.empresa_id !== empresaId) {
        throw new ForbiddenException('La sucursal no pertenece a tu empresa');
      }
    }

    return sucursal;
  }

  resolveEmpresaIdForSucursalCreate(
    actor: AuthUser,
    empresaIdFromDto?: string,
  ): string {
    if (this.accessScope.isSuperAdmin(actor)) {
      if (!empresaIdFromDto) {
        throw new BadRequestException(
          'Debes indicar la empresa para la sucursal',
        );
      }
      return empresaIdFromDto;
    }

    if (actor.role === RolesEnum.ADMIN) {
      return this.accessScope.requireEmpresaAsignada(actor);
    }

    throw new ForbiddenException('No puedes crear sucursales');
  }

  applySucursalListScope(
    qb: SelectQueryBuilder<Sucursal>,
    actor: AuthUser | null | undefined,
    alias = 'sucursal',
  ): void {
    // Usuario no autenticado o CLIENTE: solo ve sucursales activas (catálogo público)
    if (!actor || actor.role === RolesEnum.CLIENTE) {
      qb.andWhere(`${alias}.esta_activa = :activa`, { activa: true });
      return;
    }

    if (this.accessScope.isSuperAdmin(actor)) return;

    if (actor.role === RolesEnum.ADMIN || actor.role === RolesEnum.EMPLEADO) {
      if (actor.role === RolesEnum.ADMIN) {
        const empresaId = this.accessScope.requireEmpresaAsignada(actor);
        qb.andWhere(`${alias}.empresa_id = :empresaId`, { empresaId });
      } else {
        const assignedIds = actor.sucursalIds ?? [];
        if (!assignedIds.length) {
          qb.andWhere('1 = 0');
          return;
        }
        qb.andWhere(`${alias}.id IN (:...sucursalIds)`, {
          sucursalIds: assignedIds,
        });
      }
      return;
    }

    qb.andWhere('1 = 0');
  }

  applyVehiculoListScope(
    qb: SelectQueryBuilder<Vehiculo>,
    actor: AuthUser | null | undefined,
    alias = 'vehiculo',
    sucursalAlias = 'sucursal_actual',
  ): void {
    // Usuario no autenticado o CLIENTE: solo ve vehículos disponibles (catálogo público)
    if (!actor || actor.role === RolesEnum.CLIENTE) {
      qb.andWhere(`${alias}.estado = :estado`, { estado: 'DISPONIBLE' });
      return;
    }

    if (this.accessScope.isSuperAdmin(actor)) return;

    if (actor.role === RolesEnum.ADMIN) {
      const empresaId = this.accessScope.requireEmpresaAsignada(actor);
      qb.andWhere(`${sucursalAlias}.empresa_id = :empresaId`, { empresaId });
      return;
    }

    if (actor.role === RolesEnum.EMPLEADO) {
      const sucursalIds = actor.sucursalIds ?? [];
      if (!sucursalIds.length) {
        qb.andWhere('1 = 0');
        return;
      }
      qb.andWhere(`${alias}.sucursal_actual_id IN (:...sucursalIds)`, {
        sucursalIds,
      });
      qb.andWhere(`${alias}.estado = :estadoDisponible`, {
        estadoDisponible: 'DISPONIBLE',
      });
      return;
    }

    qb.andWhere('1 = 0');
  }

  async applyVehiculoQueryFilters(
    qb: SelectQueryBuilder<Vehiculo>,
    actor: AuthUser | null | undefined,
    filters: { empresa_id?: string; sucursal_id?: string },
    sucursalAlias = 'sucursal_actual',
  ): Promise<void> {
    if (filters.sucursal_id) {
      // CLIENTE o Invitado (actor nulo): puede filtrar por sucursal sin validar empresa asignada
      if (!actor || actor.role === RolesEnum.CLIENTE) {
        qb.andWhere(`${sucursalAlias}.id = :filterSucursalId`, {
          filterSucursalId: filters.sucursal_id,
        });
      } else {
        const sucursal = await this.resolveSucursalForActor(
          actor,
          filters.sucursal_id,
        );
        qb.andWhere(`${sucursalAlias}.id = :filterSucursalId`, {
          filterSucursalId: sucursal.id,
        });
      }
    }

    if (filters.empresa_id) {
      // CLIENTE o Invitado (actor nulo) puede filtrar por cualquier empresa (catálogo público)
      if (
        actor &&
        !this.accessScope.isSuperAdmin(actor) &&
        actor.role !== RolesEnum.CLIENTE
      ) {
        const empresaId = this.accessScope.requireEmpresaAsignada(actor);
        if (filters.empresa_id !== empresaId) {
          throw new ForbiddenException('No puedes filtrar por otra empresa');
        }
      }
      qb.andWhere(`${sucursalAlias}.empresa_id = :filterEmpresaId`, {
        filterEmpresaId: filters.empresa_id,
      });
    }
  }

  async assertSucursalBelongsToEmpresa(
    sucursalId: string,
    empresaId: string,
  ): Promise<Sucursal> {
    const sucursal = await this.findSucursalOrFail(sucursalId);
    if (sucursal.empresa_id !== empresaId) {
      throw new BadRequestException(
        'La sucursal no pertenece a la empresa indicada',
      );
    }
    return sucursal;
  }

  async getSucursalIdsForEmpleado(empleadoId: string): Promise<string[]> {
    const rows = await this.empleadoSucursalRepository.find({
      where: { empleado: { id: empleadoId }, esta_activo: true },
      relations: { sucursal: true },
    });
    return rows
      .map((r) => r.sucursal_id ?? r.sucursal?.id)
      .filter((id): id is string => !!id);
  }

  applyAlquilerListScope(
    qb: SelectQueryBuilder<Alquiler>,
    actor: AuthUser | null | undefined,
    alias = 'alquiler',
  ): void {
    if (!actor) {
      qb.andWhere('1 = 0');
      return;
    }

    if (actor.role === RolesEnum.CLIENTE) {
      qb.andWhere(`${alias}.cliente_id = :clienteId`, { clienteId: actor.id });
      return;
    }

    if (this.accessScope.isSuperAdmin(actor)) return;

    if (actor.role === RolesEnum.ADMIN) {
      // Filtrar por empresa a través de las sucursales del vehículo
      const empresaId = this.accessScope.requireEmpresaAsignada(actor);
      qb.andWhere(
        `(${alias}.sucursal_recojo_id IN (SELECT s.id FROM sucursales s WHERE s.empresa_id = :empresaId)
          OR ${alias}.sucursal_devolucion_id IN (SELECT s2.id FROM sucursales s2 WHERE s2.empresa_id = :empresaId))`,
        { empresaId },
      );
      return;
    }

    if (actor.role === RolesEnum.EMPLEADO) {
      const sucursalIds = actor.sucursalIds ?? [];
      if (!sucursalIds.length) {
        qb.andWhere('1 = 0');
        return;
      }
      qb.andWhere(
        `(${alias}.sucursal_recojo_id IN (:...sucursalIds) OR ${alias}.sucursal_devolucion_id IN (:...sucursalIds))`,
        { sucursalIds },
      );
      return;
    }

    qb.andWhere('1 = 0');
  }

  applyIncidenciaListScope(
    qb: SelectQueryBuilder<any>,
    actor: AuthUser | null | undefined,
    alias = 'incidencia',
  ): void {
    if (!actor) {
      qb.andWhere('1 = 0');
      return;
    }
    if (this.accessScope.isSuperAdmin(actor)) return;

    if (actor.role === RolesEnum.CLIENTE) {
      // Cliente solo ve incidencias de sus propios alquileres
      qb.innerJoin(
        'Alquiler',
        'a_inc',
        `${alias}.alquiler_id = a_inc.id`,
      ).andWhere('a_inc.cliente_id = :clienteId', { clienteId: actor.id });
      return;
    }

    if (actor.role === RolesEnum.ADMIN) {
      const empresaId = this.accessScope.requireEmpresaAsignada(actor);
      qb.innerJoin(
        'Alquiler',
        'a_inc2',
        `${alias}.alquiler_id = a_inc2.id`,
      ).andWhere(
        `(a_inc2.sucursal_recojo_id IN (SELECT s.id FROM sucursales s WHERE s.empresa_id = :empresaId)
            OR a_inc2.sucursal_devolucion_id IN (SELECT s2.id FROM sucursales s2 WHERE s2.empresa_id = :empresaId))`,
        { empresaId },
      );
      return;
    }

    if (actor.role === RolesEnum.EMPLEADO) {
      const sucursalIds = actor.sucursalIds ?? [];
      if (!sucursalIds.length) {
        qb.andWhere('1 = 0');
        return;
      }
      qb.innerJoin(
        'Alquiler',
        'a_inc3',
        `${alias}.alquiler_id = a_inc3.id`,
      ).andWhere(
        `(a_inc3.sucursal_recojo_id IN (:...sucursalIds) OR a_inc3.sucursal_devolucion_id IN (:...sucursalIds))`,
        { sucursalIds },
      );
      return;
    }

    qb.andWhere('1 = 0');
  }

  applyDanoListScope(
    qb: SelectQueryBuilder<any>,
    actor: AuthUser | null | undefined,
    alias = 'dano',
  ): void {
    this.applyIncidenciaListScope(qb, actor, alias);
  }
}
