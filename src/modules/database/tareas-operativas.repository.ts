import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TareaOperativaVehiculo } from 'src/database/entities/tarea-operativa-vehiculo.entity';

@Injectable()
export class TareasOperativasRepository {
  constructor(
    @InjectRepository(TareaOperativaVehiculo)
    private readonly repo: Repository<TareaOperativaVehiculo>,
  ) {}

  async findById(id: string): Promise<TareaOperativaVehiculo | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findOrFail(id: string): Promise<TareaOperativaVehiculo> {
    const entity = await this.findById(id);
    if (!entity) throw new NotFoundException('Tarea operativa no encontrada');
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

  async save(entity: TareaOperativaVehiculo): Promise<TareaOperativaVehiculo> {
    return this.repo.save(entity);
  }

  create(dto: Partial<TareaOperativaVehiculo>): TareaOperativaVehiculo {
    return this.repo.create(dto);
  }

  async remove(
    entity: TareaOperativaVehiculo,
  ): Promise<TareaOperativaVehiculo> {
    return this.repo.remove(entity);
  }
}
