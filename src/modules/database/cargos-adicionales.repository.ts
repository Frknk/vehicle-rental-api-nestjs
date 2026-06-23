import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CargoAdicional } from 'src/database/entities/cargo-adicional.entity';

@Injectable()
export class CargosAdicionalesRepository {
  constructor(
    @InjectRepository(CargoAdicional)
    private readonly repo: Repository<CargoAdicional>,
  ) {}

  create(data: Partial<CargoAdicional>): CargoAdicional {
    return this.repo.create(data);
  }

  save(entity: CargoAdicional): Promise<CargoAdicional> {
    return this.repo.save(entity);
  }

  async findById(id: string): Promise<CargoAdicional | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findAll(query?: {
    page?: number;
    limit?: number;
    alquiler_id?: string;
  }): Promise<{
    data: CargoAdicional[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 50;
    const skip = (page - 1) * limit;

    const [data, total] = await this.repo.findAndCount({
      where: query?.alquiler_id ? { alquiler_id: query.alquiler_id } : {},
      skip,
      take: limit,
      order: { fecha_creacion: 'DESC' },
    });

    return { data, total, page, limit };
  }

  async remove(entity: CargoAdicional): Promise<void> {
    await this.repo.remove(entity);
  }

  async findOneOrFail(id: string): Promise<CargoAdicional> {
    const entity = await this.findById(id);
    if (!entity) throw new NotFoundException('Cargo adicional no encontrado');
    return entity;
  }
}
