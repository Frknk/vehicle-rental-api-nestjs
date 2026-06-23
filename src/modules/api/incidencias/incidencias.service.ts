import { Injectable, ForbiddenException } from '@nestjs/common';
import { IncidenciaAlquiler } from 'src/database/entities/incidencia-alquiler.entity';
import { IncidenciasRepository } from 'src/modules/database/incidencias.repository';
import { CreateIncidenciaDto } from './dto/create-incidencia.dto';
import { UpdateIncidenciaDto } from './dto/update-incidencia.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { RolesEnum } from 'src/database/enums/roles.enum';

@Injectable()
export class IncidenciasService {
  constructor(private readonly repository: IncidenciasRepository) {}

  async create(
    dto: CreateIncidenciaDto,
    actor: AuthUser,
  ): Promise<IncidenciaAlquiler> {
    const entity = this.repository.create({
      alquiler_id: dto.alquiler_id,
      reportado_por_id: actor.id,
      tipo: dto.tipo,
      descripcion: dto.descripcion,
      prioridad: dto.prioridad ?? 'MEDIA',
    });
    return this.repository.save(entity);
  }

  async findAll(actor: AuthUser): Promise<IncidenciaAlquiler[]> {
    if (actor.role === RolesEnum.CLIENTE) {
      return this.repository.findAllByUser(actor.id);
    }
    return this.repository.findAllWithAlquiler();
  }

  async findByAlquiler(alquilerId: string): Promise<IncidenciaAlquiler[]> {
    return this.repository.findByAlquiler(alquilerId);
  }

  async findOne(id: string, actor: AuthUser): Promise<IncidenciaAlquiler> {
    const incidencia = await this.repository.findOrFail(id, {
      alquiler: { reserva: true },
    });

    if (
      actor.role === RolesEnum.CLIENTE &&
      incidencia.reportado_por_id !== actor.id
    ) {
      throw new ForbiddenException('No tienes acceso a esta incidencia');
    }

    return incidencia;
  }

  async update(
    id: string,
    dto: UpdateIncidenciaDto,
    actor: AuthUser,
  ): Promise<IncidenciaAlquiler> {
    const entity = await this.findOne(id, actor);

    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes actualizar incidencias');
    }

    if (dto.estado) entity.estado = dto.estado;
    if (dto.descripcion) entity.descripcion = dto.descripcion;
    return this.repository.save(entity);
  }
}
