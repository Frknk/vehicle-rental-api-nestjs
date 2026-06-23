import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ServicioAdicional } from 'src/database/entities/servicio-adicional.entity';
import { AlquilerServicio } from 'src/database/entities/alquiler-servicio.entity';

@Injectable()
export class ServiciosAdicionalesRepository {
  constructor(
    @InjectRepository(ServicioAdicional)
    private readonly repo: Repository<ServicioAdicional>,
    @InjectRepository(AlquilerServicio)
    private readonly alquilerServicioRepo: Repository<AlquilerServicio>,
  ) {}

  create(data: Partial<ServicioAdicional>): ServicioAdicional {
    return this.repo.create(data);
  }

  save(entity: ServicioAdicional): Promise<ServicioAdicional> {
    return this.repo.save(entity);
  }

  async findById(id: string): Promise<ServicioAdicional | null> {
    return this.repo.findOne({ where: { id } });
  }

  createQueryBuilder(alias: string): SelectQueryBuilder<ServicioAdicional> {
    return this.repo.createQueryBuilder(alias);
  }

  async remove(entity: ServicioAdicional): Promise<void> {
    await this.repo.remove(entity);
  }

  async findOneOrFail(id: string): Promise<ServicioAdicional> {
    const entity = await this.findById(id);
    if (!entity)
      throw new NotFoundException('Servicio adicional no encontrado');
    return entity;
  }

  async count(): Promise<number> {
    return this.repo.count();
  }

  async findAll(query?: { page?: number; limit?: number }): Promise<{
    data: ServicioAdicional[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 50;
    const skip = (page - 1) * limit;

    const [data, total] = await this.repo.findAndCount({
      skip,
      take: limit,
      order: { nombre: 'ASC' },
    });

    return { data, total, page, limit };
  }
}
