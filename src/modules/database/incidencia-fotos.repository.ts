import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IncidenciaFoto } from 'src/database/entities/incidencia-foto.entity';

@Injectable()
export class IncidenciaFotosRepository {
  constructor(
    @InjectRepository(IncidenciaFoto)
    private readonly repo: Repository<IncidenciaFoto>,
  ) {}

  async findById(id: string): Promise<IncidenciaFoto | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findOrFail(id: string): Promise<IncidenciaFoto> {
    const entity = await this.findById(id);
    if (!entity)
      throw new NotFoundException('Foto de incidencia no encontrada');
    return entity;
  }

  async findAll(query?: { page?: number; limit?: number }) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 50;
    const skip = (page - 1) * limit;
    const [data, total] = await this.repo.findAndCount({
      skip,
      take: limit,
      order: { orden: 'ASC' },
    });
    return { data, total, page, limit };
  }

  async save(entity: IncidenciaFoto): Promise<IncidenciaFoto> {
    return this.repo.save(entity);
  }

  create(dto: Partial<IncidenciaFoto>): IncidenciaFoto {
    return this.repo.create(dto);
  }

  async remove(entity: IncidenciaFoto): Promise<IncidenciaFoto> {
    return this.repo.remove(entity);
  }
}
