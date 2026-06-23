import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IncidenciaAlquiler } from 'src/database/entities/incidencia-alquiler.entity';

@Injectable()
export class IncidenciasRepository {
  constructor(
    @InjectRepository(IncidenciaAlquiler)
    private readonly repo: Repository<IncidenciaAlquiler>,
  ) {}

  async findById(
    id: string,
    relations?: Record<string, any>,
  ): Promise<IncidenciaAlquiler | null> {
    return this.repo.findOne({ where: { id }, relations });
  }

  async findOrFail(
    id: string,
    relations?: Record<string, any>,
  ): Promise<IncidenciaAlquiler> {
    const entity = await this.findById(id, relations);
    if (!entity) throw new NotFoundException('Incidencia no encontrada');
    return entity;
  }

  async findAllByUser(usuarioId: string): Promise<IncidenciaAlquiler[]> {
    return this.repo.find({
      where: { reportado_por_id: usuarioId },
      order: { fecha_reporte: 'DESC' },
    });
  }

  async findAllWithAlquiler(): Promise<IncidenciaAlquiler[]> {
    return this.repo
      .createQueryBuilder('i')
      .leftJoinAndSelect('i.alquiler', 'alquiler')
      .leftJoinAndSelect('alquiler.reserva', 'reserva')
      .orderBy('i.fecha_reporte', 'DESC')
      .getMany();
  }

  async findByAlquiler(alquilerId: string): Promise<IncidenciaAlquiler[]> {
    return this.repo.find({
      where: { alquiler_id: alquilerId },
      order: { fecha_reporte: 'DESC' },
    });
  }

  async save(entity: IncidenciaAlquiler): Promise<IncidenciaAlquiler> {
    return this.repo.save(entity);
  }

  create(dto: Partial<IncidenciaAlquiler>): IncidenciaAlquiler {
    return this.repo.create(dto);
  }

  async remove(entity: IncidenciaAlquiler): Promise<IncidenciaAlquiler> {
    return this.repo.remove(entity);
  }
}
