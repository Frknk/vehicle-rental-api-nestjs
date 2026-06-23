import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Devolucion } from 'src/database/entities/devolucion.entity';

@Injectable()
export class DevolucionesRepository {
  constructor(
    @InjectRepository(Devolucion)
    private readonly repo: Repository<Devolucion>,
  ) {}

  async findById(id: string): Promise<Devolucion | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findOrFail(id: string): Promise<Devolucion> {
    const entity = await this.findById(id);
    if (!entity) throw new NotFoundException('Devolución no encontrada');
    return entity;
  }

  async findAll(query?: { page?: number; limit?: number }) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 50;
    const skip = (page - 1) * limit;
    const [data, total] = await this.repo.findAndCount({
      skip,
      take: limit,
      order: { fecha_creacion: 'DESC' },
    });
    return { data, total, page, limit };
  }

  async save(entity: Devolucion): Promise<Devolucion> {
    return this.repo.save(entity);
  }

  create(dto: Partial<Devolucion>): Devolucion {
    return this.repo.create(dto);
  }

  async remove(entity: Devolucion): Promise<Devolucion> {
    return this.repo.remove(entity);
  }
}
