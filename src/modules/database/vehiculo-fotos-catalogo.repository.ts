import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehiculoFotoCatalogo } from 'src/database/entities/vehiculo-foto-catalogo.entity';

@Injectable()
export class VehiculoFotosCatalogoRepository {
  constructor(
    @InjectRepository(VehiculoFotoCatalogo)
    private readonly repo: Repository<VehiculoFotoCatalogo>,
  ) {}

  async findById(id: string): Promise<VehiculoFotoCatalogo | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findOrFail(id: string): Promise<VehiculoFotoCatalogo> {
    const entity = await this.findById(id);
    if (!entity) throw new NotFoundException('Foto no encontrada');
    return entity;
  }

  async findAll(query?: { page?: number; limit?: number }) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 50;
    const skip = (page - 1) * limit;
    const [data, total] = await this.repo.findAndCount({
      skip,
      take: limit,
      order: { orden: 'ASC' },
    });
    return { data, total, page, limit };
  }

  async save(entity: VehiculoFotoCatalogo): Promise<VehiculoFotoCatalogo> {
    return this.repo.save(entity);
  }

  create(dto: Partial<VehiculoFotoCatalogo>): VehiculoFotoCatalogo {
    return this.repo.create(dto);
  }

  async remove(entity: VehiculoFotoCatalogo): Promise<VehiculoFotoCatalogo> {
    return this.repo.remove(entity);
  }
}
