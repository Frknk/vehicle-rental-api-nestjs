import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CalificacionAlquiler } from './entities/calificacion-alquiler.entity';
import { CreateCalificacionDto } from './dto/create-calificacion.dto';

@Injectable()
export class CalificacionesService {
  constructor(
    @InjectRepository(CalificacionAlquiler)
    private readonly repository: Repository<CalificacionAlquiler>,
  ) {}

  async createOrUpdate(
    dto: CreateCalificacionDto,
  ): Promise<CalificacionAlquiler> {
    const existing = await this.repository.findOne({
      where: { alquiler_id: dto.alquiler_id },
    });
    if (existing) {
      if (dto.cliente_calificacion != null)
        existing.cliente_calificacion = dto.cliente_calificacion;
      if (dto.empresa_calificacion != null)
        existing.empresa_calificacion = dto.empresa_calificacion;
      if (dto.cliente_comentario != null)
        existing.cliente_comentario = dto.cliente_comentario;
      if (dto.empresa_comentario != null)
        existing.empresa_comentario = dto.empresa_comentario;
      return this.repository.save(existing);
    }

    const entity = this.repository.create({
      alquiler: { id: dto.alquiler_id },
      cliente_calificacion: dto.cliente_calificacion ?? null,
      empresa_calificacion: dto.empresa_calificacion ?? null,
      cliente_comentario: dto.cliente_comentario ?? null,
      empresa_comentario: dto.empresa_comentario ?? null,
    });
    return this.repository.save(entity);
  }

  async findByAlquiler(
    alquilerId: string,
  ): Promise<CalificacionAlquiler | null> {
    return this.repository.findOne({ where: { alquiler_id: alquilerId } });
  }
}
