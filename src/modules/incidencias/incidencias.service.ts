import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IncidenciaAlquiler } from './entities/incidencia-alquiler.entity';
import { CreateIncidenciaDto } from './dto/create-incidencia.dto';
import { UpdateIncidenciaDto } from './dto/update-incidencia.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Injectable()
export class IncidenciasService {
  constructor(
    @InjectRepository(IncidenciaAlquiler)
    private readonly repository: Repository<IncidenciaAlquiler>,
  ) {}

  async create(
    dto: CreateIncidenciaDto,
    actor: AuthUser,
  ): Promise<IncidenciaAlquiler> {
    const entity = this.repository.create({
      alquiler: { id: dto.alquiler_id },
      usuario: { id: actor.id },
      tipo: dto.tipo,
      comentario: dto.comentario,
      foto_url: dto.foto_url ?? null,
      prioridad: dto.prioridad ?? 'MEDIA',
    });
    return this.repository.save(entity);
  }

  async findByAlquiler(alquilerId: string): Promise<IncidenciaAlquiler[]> {
    return this.repository.find({
      where: { alquiler_id: alquilerId },
      order: { fecha_creacion: 'DESC' },
    });
  }

  async update(
    id: string,
    dto: UpdateIncidenciaDto,
  ): Promise<IncidenciaAlquiler> {
    const entity = await this.repository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Incidencia no encontrada');
    if (dto.estado) entity.estado = dto.estado;
    if (dto.comentario) entity.comentario = dto.comentario;
    return this.repository.save(entity);
  }
}
