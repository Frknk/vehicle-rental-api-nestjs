import { Injectable } from '@nestjs/common';
import { VehiculoEstadoOperativo } from 'src/database/entities/vehiculo-estado-operativo.entity';
import { VehiculoEstadoOperativoRepository } from 'src/modules/database/vehiculo-estado-operativo.repository';
import { CreateVehiculoEstadoOperativoDto } from './dto/create-vehiculo-estado-operativo.dto';
import { UpdateVehiculoEstadoOperativoDto } from './dto/update-vehiculo-estado-operativo.dto';

@Injectable()
export class VehiculoEstadoOperativoService {
  constructor(private readonly repo: VehiculoEstadoOperativoRepository) {}

  async create(
    dto: CreateVehiculoEstadoOperativoDto,
  ): Promise<VehiculoEstadoOperativo> {
    const entity = this.repo.create({
      vehiculo_id: dto.vehiculo_id,
      limpio: dto.limpio ?? true,
      desinfectado: dto.desinfectado ?? true,
      tanque_combustible: dto.tanque_combustible ?? 'COMPLETO',
      soat_vigente: dto.soat_vigente ?? true,
      revision_tecnica_vigente: dto.revision_tecnica_vigente ?? true,
      sin_danos_visibles: dto.sin_danos_visibles ?? true,
      llanta_repuesto: dto.llanta_repuesto ?? true,
      gata: dto.gata ?? true,
      llave_ruedas: dto.llave_ruedas ?? true,
      triangulo_seguridad: dto.triangulo_seguridad ?? true,
      extintor: dto.extintor ?? true,
      botiquin: dto.botiquin ?? true,
    });
    return this.repo.save(entity);
  }

  async findAll(query?: { page?: number; limit?: number }) {
    return this.repo.findAll(query);
  }

  async findOne(id: string): Promise<VehiculoEstadoOperativo> {
    return this.repo.findOrFail(id);
  }

  async update(
    id: string,
    dto: UpdateVehiculoEstadoOperativoDto,
  ): Promise<VehiculoEstadoOperativo> {
    const entity = await this.repo.findOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Estado operativo eliminado' };
  }
}
