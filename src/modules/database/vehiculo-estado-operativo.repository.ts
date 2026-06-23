import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehiculoEstadoOperativo } from 'src/database/entities/vehiculo-estado-operativo.entity';

@Injectable()
export class VehiculoEstadoOperativoRepository {
  constructor(
    @InjectRepository(VehiculoEstadoOperativo)
    private readonly repo: Repository<VehiculoEstadoOperativo>,
  ) {}

  async findById(id: string): Promise<VehiculoEstadoOperativo | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findOrFail(id: string): Promise<VehiculoEstadoOperativo> {
    const entity = await this.findById(id);
    if (!entity) throw new NotFoundException('Estado operativo no encontrado');
    return entity;
  }

  async findAll(query?: { page?: number; limit?: number }) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 50;
    const skip = (page - 1) * limit;
    const [data, total] = await this.repo.findAndCount({
      skip,
      take: limit,
      order: { vehiculo_id: 'ASC' },
    });
    return { data, total, page, limit };
  }

  async save(
    entity: VehiculoEstadoOperativo,
  ): Promise<VehiculoEstadoOperativo> {
    return this.repo.save(entity);
  }

  create(dto: Partial<VehiculoEstadoOperativo>): VehiculoEstadoOperativo {
    return this.repo.create(dto);
  }

  async remove(
    entity: VehiculoEstadoOperativo,
  ): Promise<VehiculoEstadoOperativo> {
    return this.repo.remove(entity);
  }
}
