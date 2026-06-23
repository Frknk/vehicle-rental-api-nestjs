import { Injectable } from '@nestjs/common';
import { TareaOperativaVehiculo } from 'src/database/entities/tarea-operativa-vehiculo.entity';
import { TareasOperativasRepository } from 'src/modules/database/tareas-operativas.repository';
import { CreateTareaOperativaDto } from './dto/create-tarea-operativa.dto';
import { UpdateTareaOperativaDto } from './dto/update-tarea-operativa.dto';

@Injectable()
export class TareasOperativasService {
  constructor(private readonly repo: TareasOperativasRepository) {}

  async create(dto: CreateTareaOperativaDto): Promise<TareaOperativaVehiculo> {
    const entity = this.repo.create({
      vehiculo_id: dto.vehiculo_id,
      alquiler_id: dto.alquiler_id ?? null,
      sucursal_id: dto.sucursal_id,
      tipo_tarea: dto.tipo_tarea,
      descripcion: dto.descripcion ?? null,
      estado: dto.estado ?? 'PENDIENTE',
      asignado_a_id: dto.asignado_a_id ?? null,
      fecha_programada: dto.fecha_programada
        ? new Date(dto.fecha_programada)
        : null,
      fecha_inicio: dto.fecha_inicio ? new Date(dto.fecha_inicio) : null,
      fecha_fin: dto.fecha_fin ? new Date(dto.fecha_fin) : null,
    });
    return this.repo.save(entity);
  }

  async findAll(query?: { page?: number; limit?: number }) {
    return this.repo.findAll(query);
  }

  async findOne(id: string): Promise<TareaOperativaVehiculo> {
    return this.repo.findOrFail(id);
  }

  async update(
    id: string,
    dto: UpdateTareaOperativaDto,
  ): Promise<TareaOperativaVehiculo> {
    const entity = await this.repo.findOrFail(id);
    if (dto.fecha_programada !== undefined)
      entity.fecha_programada = dto.fecha_programada
        ? new Date(dto.fecha_programada)
        : null;
    if (dto.fecha_inicio !== undefined)
      entity.fecha_inicio = dto.fecha_inicio
        ? new Date(dto.fecha_inicio)
        : null;
    if (dto.fecha_fin !== undefined)
      entity.fecha_fin = dto.fecha_fin ? new Date(dto.fecha_fin) : null;
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Tarea operativa eliminada' };
  }
}
