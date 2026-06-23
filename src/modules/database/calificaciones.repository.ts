import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CalificacionAlquiler } from 'src/database/entities/calificacion-alquiler.entity';

@Injectable()
export class CalificacionesRepository {
  constructor(
    @InjectRepository(CalificacionAlquiler)
    private readonly repo: Repository<CalificacionAlquiler>,
  ) {}

  async findById(id: string): Promise<CalificacionAlquiler | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByAlquiler(
    alquilerId: string,
  ): Promise<CalificacionAlquiler | null> {
    return this.repo.findOne({ where: { alquiler_id: alquilerId } });
  }

  async save(entity: CalificacionAlquiler): Promise<CalificacionAlquiler> {
    return this.repo.save(entity);
  }

  create(dto: Partial<CalificacionAlquiler>): CalificacionAlquiler {
    return this.repo.create(dto);
  }
}
