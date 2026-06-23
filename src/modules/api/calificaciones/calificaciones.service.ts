import { Injectable } from '@nestjs/common';
import { CalificacionAlquiler } from 'src/database/entities/calificacion-alquiler.entity';
import { CalificacionesRepository } from 'src/modules/database/calificaciones.repository';
import { CreateCalificacionDto } from './dto/create-calificacion.dto';

@Injectable()
export class CalificacionesService {
  constructor(private readonly repository: CalificacionesRepository) {}

  async createOrUpdate(
    dto: CreateCalificacionDto,
  ): Promise<CalificacionAlquiler> {
    const existing = await this.repository.findByAlquiler(dto.alquiler_id);
    if (existing) {
      if (dto.puntuacion_cliente != null)
        existing.puntuacion_cliente = dto.puntuacion_cliente;
      if (dto.puntuacion_empresa != null)
        existing.puntuacion_empresa = dto.puntuacion_empresa;
      if (dto.comentario_cliente != null)
        existing.comentario_cliente = dto.comentario_cliente;
      if (dto.comentario_empresa != null)
        existing.comentario_empresa = dto.comentario_empresa;
      return this.repository.save(existing);
    }

    const entity = this.repository.create({
      alquiler_id: dto.alquiler_id,
      cliente_id: dto.cliente_id,
      puntuacion_cliente: dto.puntuacion_cliente ?? null,
      puntuacion_empresa: dto.puntuacion_empresa ?? null,
      comentario_cliente: dto.comentario_cliente ?? null,
      comentario_empresa: dto.comentario_empresa ?? null,
    });
    return this.repository.save(entity);
  }

  async findByAlquiler(
    alquilerId: string,
  ): Promise<CalificacionAlquiler | null> {
    return this.repository.findByAlquiler(alquilerId);
  }
}
