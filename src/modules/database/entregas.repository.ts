import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Entrega } from 'src/database/entities/entrega.entity';

@Injectable()
export class EntregasRepository {
  constructor(
    @InjectRepository(Entrega)
    private readonly repo: Repository<Entrega>,
  ) {}

  async findById(id: string): Promise<Entrega | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findOrFail(id: string): Promise<Entrega> {
    const entity = await this.findById(id);
    if (!entity) throw new NotFoundException('Entrega no encontrada');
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

  async save(entity: Entrega): Promise<Entrega> {
    return this.repo.save(entity);
  }

  create(dto: Partial<Entrega>): Entrega {
    return this.repo.create(dto);
  }

  async remove(entity: Entrega): Promise<Entrega> {
    return this.repo.remove(entity);
  }
}
