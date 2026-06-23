import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { CategoriaVehiculo } from 'src/database/entities/categoria-vehiculo.entity';
import { VehiculosQueryDto } from 'src/modules/api/vehiculos/dto/vehiculos-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { FleetScopeService } from 'src/modules/database/fleet-scope.service';

@Injectable()
export class VehiculosRepository {
  constructor(
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepo: Repository<Vehiculo>,
    @InjectRepository(CategoriaVehiculo)
    private readonly categoriaRepo: Repository<CategoriaVehiculo>,
    private readonly fleetScope: FleetScopeService,
  ) {}

  async findById(id: string): Promise<Vehiculo | null> {
    return this.vehiculoRepo.findOne({
      where: { id },
      relations: {
        categoria: true,
        sucursal_actual: { empresa: true },
        estado_operativo: true,
      },
    });
  }

  async findAllWithFilters(
    query: VehiculosQueryDto | undefined,
    actor?: AuthUser | null,
  ): Promise<{
    data: Vehiculo[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const qb = this.vehiculoRepo
      .createQueryBuilder('vehiculo')
      .leftJoinAndSelect('vehiculo.categoria', 'categoria')
      .leftJoinAndSelect('vehiculo.sucursal_actual', 'sucursal_actual')
      .leftJoinAndSelect('sucursal_actual.empresa', 'empresa')
      .leftJoinAndSelect('vehiculo.estado_operativo', 'estado_operativo')
      .andWhere('empresa.esta_activa = 1')
      .andWhere('sucursal_actual.esta_activa = 1')
      .orderBy('vehiculo.placa', 'ASC');

    this.fleetScope.applyVehiculoListScope(qb, actor);

    if (query?.estado) {
      qb.andWhere('vehiculo.estado = :estado', { estado: query.estado });
    }

    if (query?.empresa_id || query?.sucursal_id) {
      await this.fleetScope.applyVehiculoQueryFilters(qb, actor, {
        empresa_id: query.empresa_id,
        sucursal_id: query.sucursal_id,
      });
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { data, total, page, limit };
  }

  async save(entity: Vehiculo): Promise<Vehiculo> {
    return this.vehiculoRepo.save(entity);
  }

  create(entityLike: Partial<Vehiculo>): Vehiculo {
    return this.vehiculoRepo.create(entityLike);
  }

  merge(target: Vehiculo, source: Partial<Vehiculo>): Vehiculo {
    return this.vehiculoRepo.merge(target, source);
  }

  async remove(entity: Vehiculo): Promise<Vehiculo> {
    return this.vehiculoRepo.remove(entity);
  }

  async findCategoriaById(id: string): Promise<CategoriaVehiculo | null> {
    return this.categoriaRepo.findOne({ where: { id } });
  }

  async updateVehiculoEstado(id: string, estado: string): Promise<void> {
    await this.vehiculoRepo.update(id, { estado: estado as any });
  }
}
