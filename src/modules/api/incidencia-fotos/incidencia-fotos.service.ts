import { Injectable } from '@nestjs/common';
import { IncidenciaFoto } from 'src/database/entities/incidencia-foto.entity';
import { IncidenciaFotosRepository } from 'src/modules/database/incidencia-fotos.repository';
import { CreateIncidenciaFotoDto } from './dto/create-incidencia-foto.dto';
import { UpdateIncidenciaFotoDto } from './dto/update-incidencia-foto.dto';

@Injectable()
export class IncidenciaFotosService {
  constructor(private readonly repo: IncidenciaFotosRepository) {}

  async create(dto: CreateIncidenciaFotoDto): Promise<IncidenciaFoto> {
    const entity = this.repo.create({
      incidencia_id: dto.incidencia_id,
      nombre_archivo: dto.nombre_archivo ?? null,
      mime_type: dto.mime_type ?? null,
      orden: dto.orden ?? 1,
    });
    return this.repo.save(entity);
  }

  async findAll(query?: { page?: number; limit?: number }) {
    return this.repo.findAll(query);
  }

  async findOne(id: string): Promise<IncidenciaFoto> {
    return this.repo.findOrFail(id);
  }

  async update(
    id: string,
    dto: UpdateIncidenciaFotoDto,
  ): Promise<IncidenciaFoto> {
    const entity = await this.repo.findOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Foto de incidencia eliminada' };
  }
}
