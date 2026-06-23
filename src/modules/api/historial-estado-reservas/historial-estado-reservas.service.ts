import { Injectable } from '@nestjs/common';
import { HistorialEstadoReserva } from 'src/database/entities/historial-estado-reserva.entity';
import { HistorialEstadoReservasRepository } from 'src/modules/database/historial-estado-reservas.repository';
import { CreateHistorialEstadoReservaDto } from './dto/create-historial-estado-reserva.dto';
import { UpdateHistorialEstadoReservaDto } from './dto/update-historial-estado-reserva.dto';

@Injectable()
export class HistorialEstadoReservasService {
  constructor(private readonly repo: HistorialEstadoReservasRepository) {}

  async create(
    dto: CreateHistorialEstadoReservaDto,
  ): Promise<HistorialEstadoReserva> {
    const entity = this.repo.create({
      reserva_id: dto.reserva_id,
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

  async findOne(id: string): Promise<HistorialEstadoReserva> {
    return this.repo.findOrFail(id);
  }

  async update(
    id: string,
    dto: UpdateHistorialEstadoReservaDto,
  ): Promise<HistorialEstadoReserva> {
    const entity = await this.repo.findOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Historial de reserva eliminado' };
  }
}
