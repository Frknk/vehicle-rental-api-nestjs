import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistorialEstadoAlquiler } from 'src/database/entities/historial-estado-alquiler.entity';

@Injectable()
export class HistorialEstadoAlquileresRepository {
  constructor(
    @InjectRepository(HistorialEstadoAlquiler)
    private readonly repo: Repository<HistorialEstadoAlquiler>,
  ) {}

  async findById(id: string): Promise<HistorialEstadoAlquiler | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findOrFail(id: string): Promise<HistorialEstadoAlquiler> {
    const entity = await this.findById(id);
    if (!entity)
      throw new NotFoundException('Historial de alquiler no encontrado');
    return entity;
  }

  async findAll(query?: { page?: number; limit?: number }) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 50;
    const skip = (page - 1) * limit;
    const [data, total] = await this.repo.findAndCount({
      skip,
      take: limit,
      order: { fecha_cambio: 'DESC' },
    });
    return { data, total, page, limit };
  }

  async save(
    entity: HistorialEstadoAlquiler,
  ): Promise<HistorialEstadoAlquiler> {
    return this.repo.save(entity);
  }

  create(dto: Partial<HistorialEstadoAlquiler>): HistorialEstadoAlquiler {
    return this.repo.create(dto);
  }

  async remove(
    entity: HistorialEstadoAlquiler,
  ): Promise<HistorialEstadoAlquiler> {
    return this.repo.remove(entity);
  }
}
