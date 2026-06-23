import { Injectable } from '@nestjs/common';
import { VehiculoFotoCatalogo } from 'src/database/entities/vehiculo-foto-catalogo.entity';
import { VehiculoFotosCatalogoRepository } from 'src/modules/database/vehiculo-fotos-catalogo.repository';
import { CreateVehiculoFotoCatalogoDto } from './dto/create-vehiculo-foto-catalogo.dto';
import { UpdateVehiculoFotoCatalogoDto } from './dto/update-vehiculo-foto-catalogo.dto';

@Injectable()
export class VehiculosFotosCatalogoService {
  constructor(private readonly repo: VehiculoFotosCatalogoRepository) {}

  async create(
    dto: CreateVehiculoFotoCatalogoDto,
  ): Promise<VehiculoFotoCatalogo> {
    const entity = this.repo.create({
      vehiculo_id: dto.vehiculo_id,
      foto_url: dto.foto_url,
      tipo_foto: dto.tipo_foto ?? null,
      orden: dto.orden ?? 1,
      es_principal: dto.es_principal ?? false,
    });
    return this.repo.save(entity);
  }

  async findAll(query?: { page?: number; limit?: number }) {
    return this.repo.findAll(query);
  }

  async findOne(id: string): Promise<VehiculoFotoCatalogo> {
    return this.repo.findOrFail(id);
  }

  async update(
    id: string,
    dto: UpdateVehiculoFotoCatalogoDto,
  ): Promise<VehiculoFotoCatalogo> {
    const entity = await this.repo.findOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Foto eliminada' };
  }
}
