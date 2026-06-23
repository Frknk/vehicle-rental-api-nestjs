import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistorialEstadoVehiculo } from 'src/database/entities/historial-estado-vehiculo.entity';

@Injectable()
export class HistorialEstadoVehiculosRepository {
  constructor(
    @InjectRepository(HistorialEstadoVehiculo)
    private readonly repo: Repository<HistorialEstadoVehiculo>,
  ) {}

  async findById(id: string): Promise<HistorialEstadoVehiculo | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findOrFail(id: string): Promise<HistorialEstadoVehiculo> {
    const entity = await this.findById(id);
    if (!entity)
      throw new NotFoundException('Historial de estado no encontrado');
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
    entity: HistorialEstadoVehiculo,
  ): Promise<HistorialEstadoVehiculo> {
    return this.repo.save(entity);
  }

  create(dto: Partial<HistorialEstadoVehiculo>): HistorialEstadoVehiculo {
    return this.repo.create(dto);
  }

  async remove(
    entity: HistorialEstadoVehiculo,
  ): Promise<HistorialEstadoVehiculo> {
    return this.repo.remove(entity);
  }
}
