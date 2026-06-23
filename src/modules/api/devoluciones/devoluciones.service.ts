import { Injectable } from '@nestjs/common';
import { Devolucion } from 'src/database/entities/devolucion.entity';
import { DevolucionesRepository } from 'src/modules/database/devoluciones.repository';
import { CreateDevolucionDto } from './dto/create-devolucion.dto';
import { UpdateDevolucionDto } from './dto/update-devolucion.dto';

@Injectable()
export class DevolucionesService {
  constructor(private readonly repo: DevolucionesRepository) {}

  async create(dto: CreateDevolucionDto): Promise<Devolucion> {
    const entity = this.repo.create({
      alquiler_id: dto.alquiler_id,
      empleado_id: dto.empleado_id,
      kilometraje_final: dto.kilometraje_final,
      combustible_final_pct: dto.combustible_final_pct,
      observaciones: dto.observaciones ?? null,
    });
    return this.repo.save(entity);
  }

  async findAll(query?: { page?: number; limit?: number }) {
    return this.repo.findAll(query);
  }

  async findOne(id: string): Promise<Devolucion> {
    return this.repo.findOrFail(id);
  }

  async update(id: string, dto: UpdateDevolucionDto): Promise<Devolucion> {
    const entity = await this.repo.findOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Devolución eliminada' };
  }
}
