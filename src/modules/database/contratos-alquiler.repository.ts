import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContratoAlquiler } from 'src/database/entities/contrato-alquiler.entity';

@Injectable()
export class ContratosAlquilerRepository {
  constructor(
    @InjectRepository(ContratoAlquiler)
    private readonly repo: Repository<ContratoAlquiler>,
  ) {}

  create(data: Partial<ContratoAlquiler>): ContratoAlquiler {
    return this.repo.create(data);
  }

  save(entity: ContratoAlquiler): Promise<ContratoAlquiler> {
    return this.repo.save(entity);
  }

  async findById(id: string): Promise<ContratoAlquiler | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findAll(query?: { page?: number; limit?: number }): Promise<{
    data: ContratoAlquiler[];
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
      order: { fecha_creacion: 'DESC' },
    });

    return { data, total, page, limit };
  }

  async remove(entity: ContratoAlquiler): Promise<void> {
    await this.repo.remove(entity);
  }

  async findOneOrFail(id: string): Promise<ContratoAlquiler> {
    const entity = await this.findById(id);
    if (!entity)
      throw new NotFoundException('Contrato de alquiler no encontrado');
    return entity;
  }
}
