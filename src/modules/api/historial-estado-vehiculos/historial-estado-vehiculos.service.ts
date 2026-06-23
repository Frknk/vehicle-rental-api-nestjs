import { Injectable } from '@nestjs/common';
import { HistorialEstadoVehiculo } from 'src/database/entities/historial-estado-vehiculo.entity';
import { HistorialEstadoVehiculosRepository } from 'src/modules/database/historial-estado-vehiculos.repository';
import { CreateHistorialEstadoVehiculoDto } from './dto/create-historial-estado-vehiculo.dto';
import { UpdateHistorialEstadoVehiculoDto } from './dto/update-historial-estado-vehiculo.dto';

@Injectable()
export class HistorialEstadoVehiculosService {
  constructor(private readonly repo: HistorialEstadoVehiculosRepository) {}

  async create(
    dto: CreateHistorialEstadoVehiculoDto,
  ): Promise<HistorialEstadoVehiculo> {
    const entity = this.repo.create({
      vehiculo_id: dto.vehiculo_id,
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

  async findOne(id: string): Promise<HistorialEstadoVehiculo> {
    return this.repo.findOrFail(id);
  }

  async update(
    id: string,
    dto: UpdateHistorialEstadoVehiculoDto,
  ): Promise<HistorialEstadoVehiculo> {
    const entity = await this.repo.findOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Historial de estado eliminado' };
  }
}
