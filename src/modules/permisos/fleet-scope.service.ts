import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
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

    private readonly accessScope: AccessScopeService,
  ) {}

  requireSucursalAsignada(actor: AuthUser): string {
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
    return this.accessScope.ensureFound(row, `Sucursal con ID ${id} no encontrada`);
  }

  async findVehiculoOrFail(id: string): Promise<Vehiculo> {
    const row = await this.vehiculoRepository.findOne({
      where: { id },
      relations: {
        categoria: true,
        sucursal_actual: { empresa: true },
      },
    });
    return this.accessScope.ensureFound(row, `Vehículo con ID ${id} no encontrado`);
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
      if (actor.empresaId === empresaId) return;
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
    const empresaId =
      sucursal?.empresa_id ?? sucursal?.empresa?.id ?? null;

    if (actor.role === RolesEnum.ADMIN) {
      if (actor.empresaId && actor.empresaId === empresaId) return;
      throw new ForbiddenException('No tienes acceso a este vehículo');
    }

    if (actor.role === RolesEnum.EMPLEADO) {
      const sucursalId = vehiculo.sucursal_actual_id ?? sucursal?.id;
      if (actor.sucursalId && actor.sucursalId === sucursalId) return;
      throw new ForbiddenException(
        'Solo puedes ver vehículos de tu sucursal asignada',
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
        throw new ForbiddenException(
          'La sucursal no pertenece a tu empresa',
        );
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
      const empresaId = this.accessScope.requireEmpresaAsignada(actor);
      qb.andWhere(`${alias}.empresa_id = :empresaId`, { empresaId });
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
      const sucursalId = this.requireSucursalAsignada(actor);
      qb.andWhere(`${alias}.sucursal_actual_id = :sucursalId`, {
        sucursalId,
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
      if (actor && !this.accessScope.isSuperAdmin(actor) && actor.role !== RolesEnum.CLIENTE) {
        const empresaId = this.accessScope.requireEmpresaAsignada(actor);
        if (filters.empresa_id !== empresaId) {
          throw new ForbiddenException(
            'No puedes filtrar por otra empresa',
          );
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
}
