import { Injectable } from '@nestjs/common';
import { HistorialEstadoAlquiler } from 'src/database/entities/historial-estado-alquiler.entity';
import { HistorialEstadoAlquileresRepository } from 'src/modules/database/historial-estado-alquileres.repository';
import { CreateHistorialEstadoAlquilerDto } from './dto/create-historial-estado-alquiler.dto';
import { UpdateHistorialEstadoAlquilerDto } from './dto/update-historial-estado-alquiler.dto';

@Injectable()
export class HistorialEstadoAlquileresService {
  constructor(private readonly repo: HistorialEstadoAlquileresRepository) {}

  async create(
    dto: CreateHistorialEstadoAlquilerDto,
  ): Promise<HistorialEstadoAlquiler> {
    const entity = this.repo.create({
      alquiler_id: dto.alquiler_id,
      estado_anterior: dto.estado_anterior ?? null,
      estado_nuevo: dto.estado_nuevo,
      motivo: dto.motivo ?? null,
      usuario_id: dto.usuario_id ?? null,
    });
    return this.repo.save(entity);
  }

  async findAll(query?: { page?: number; limit?: number }) {
    return this.repo.findAll(query);
  }

  async findOne(id: string): Promise<HistorialEstadoAlquiler> {
    return this.repo.findOrFail(id);
  }

  async update(
    id: string,
    dto: UpdateHistorialEstadoAlquilerDto,
  ): Promise<HistorialEstadoAlquiler> {
    const entity = await this.repo.findOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Historial de alquiler eliminado' };
  }
}
