import { Injectable } from '@nestjs/common';
import { Entrega } from 'src/database/entities/entrega.entity';
import { EntregasRepository } from 'src/modules/database/entregas.repository';
import { CreateEntregaDto } from './dto/create-entrega.dto';
import { UpdateEntregaDto } from './dto/update-entrega.dto';

@Injectable()
export class EntregasService {
  constructor(private readonly repo: EntregasRepository) {}

  async create(dto: CreateEntregaDto): Promise<Entrega> {
    const entity = this.repo.create({
      alquiler_id: dto.alquiler_id,
      empleado_id: dto.empleado_id,
      kilometraje_inicial: dto.kilometraje_inicial,
      combustible_inicial_pct: dto.combustible_inicial_pct,
      observaciones: dto.observaciones ?? null,
      firma_cliente: dto.firma_cliente ?? false,
      firma_empleado: dto.firma_empleado ?? false,
    });
    return this.repo.save(entity);
  }

  async findAll(query?: { page?: number; limit?: number }) {
    return this.repo.findAll(query);
  }

  async findOne(id: string): Promise<Entrega> {
    return this.repo.findOrFail(id);
  }

  async update(id: string, dto: UpdateEntregaDto): Promise<Entrega> {
    const entity = await this.repo.findOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Entrega eliminada' };
  }
}
