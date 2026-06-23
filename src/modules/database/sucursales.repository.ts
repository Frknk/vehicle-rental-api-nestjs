import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { Perfil } from 'src/database/entities/perfil.entity';
import { EmpleadoSucursal } from 'src/database/entities/empleado-sucursal.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { SucursalesQueryDto } from 'src/modules/api/sucursales/dto/sucursales-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { FleetScopeService } from 'src/modules/database/fleet-scope.service';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';

@Injectable()
export class SucursalesRepository {
  constructor(
    @InjectRepository(Sucursal)
    private readonly sucursalRepo: Repository<Sucursal>,
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepo: Repository<Vehiculo>,
    @InjectRepository(Perfil)
    private readonly perfilRepo: Repository<Perfil>,
    @InjectRepository(EmpleadoSucursal)
    private readonly empleadoSucursalRepo: Repository<EmpleadoSucursal>,
    @InjectRepository(Empresa)
    private readonly empresaRepo: Repository<Empresa>,
    private readonly fleetScope: FleetScopeService,
    private readonly accessScope: AccessScopeService,
  ) {}

  async findById(id: string): Promise<Sucursal | null> {
    return this.sucursalRepo.findOne({
      where: { id },
      relations: { empresa: true },
    });
  }

  async findAllWithFilters(
    query: SucursalesQueryDto | undefined,
    actor?: AuthUser | null,
  ): Promise<{
    data: Sucursal[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const qb = this.sucursalRepo
      .createQueryBuilder('sucursal')
      .leftJoinAndSelect('sucursal.empresa', 'empresa')
      .orderBy('sucursal.nombre', 'ASC');

    this.fleetScope.applySucursalListScope(qb, actor);

    if (query?.empresa_id) {
      if (
        actor &&
        !this.accessScope.isSuperAdmin(actor) &&
        actor.role !== 'CLIENTE'
      ) {
        const empresaId = this.accessScope.requireEmpresaAsignada(actor);
        if (query.empresa_id !== empresaId) {
          throw new Error('No puedes filtrar por otra empresa');
        }
      }
      qb.andWhere('sucursal.empresa_id = :filterEmpresaId', {
        filterEmpresaId: query.empresa_id,
      });
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { data, total, page, limit };
  }

  async save(entity: Sucursal): Promise<Sucursal> {
    return this.sucursalRepo.save(entity);
  }

  create(entityLike: Partial<Sucursal>): Sucursal {
    return this.sucursalRepo.create(entityLike);
  }

  merge(target: Sucursal, source: Partial<Sucursal>): Sucursal {
    return this.sucursalRepo.merge(target, source);
  }

  async remove(entity: Sucursal): Promise<Sucursal> {
    return this.sucursalRepo.remove(entity);
  }

  async findEmpleadosBySucursal(
    sucursalId: string,
  ): Promise<EmpleadoSucursal[]> {
    return this.empleadoSucursalRepo.find({
      where: { sucursal_id: sucursalId, esta_activo: true },
      relations: { empleado: true },
    });
  }

  async rawQuery(query: string, params?: any[]): Promise<any> {
    return this.sucursalRepo.query(query, params);
  }

  get manager() {
    return this.sucursalRepo.manager;
  }
}
