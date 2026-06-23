import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistorialEstadoReserva } from 'src/database/entities/historial-estado-reserva.entity';

@Injectable()
export class HistorialEstadoReservasRepository {
  constructor(
    @InjectRepository(HistorialEstadoReserva)
    private readonly repo: Repository<HistorialEstadoReserva>,
  ) {}

  async findById(id: string): Promise<HistorialEstadoReserva | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findOrFail(id: string): Promise<HistorialEstadoReserva> {
    const entity = await this.findById(id);
    if (!entity)
      throw new NotFoundException('Historial de reserva no encontrado');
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

  async save(entity: HistorialEstadoReserva): Promise<HistorialEstadoReserva> {
    return this.repo.save(entity);
  }

  create(dto: Partial<HistorialEstadoReserva>): HistorialEstadoReserva {
    return this.repo.create(dto);
  }

  async remove(
    entity: HistorialEstadoReserva,
  ): Promise<HistorialEstadoReserva> {
    return this.repo.remove(entity);
  }
}
