import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LiquidacionFinal } from 'src/database/entities/liquidacion-final.entity';

@Injectable()
export class LiquidacionesRepository {
  constructor(
    @InjectRepository(LiquidacionFinal)
    private readonly repo: Repository<LiquidacionFinal>,
  ) {}

  create(data: Partial<LiquidacionFinal>): LiquidacionFinal {
    return this.repo.create(data);
  }

  save(entity: LiquidacionFinal): Promise<LiquidacionFinal> {
    return this.repo.save(entity);
  }

  async findById(id: string): Promise<LiquidacionFinal | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findAll(query?: {
    page?: number;
    limit?: number;
    alquiler_id?: string;
    reserva_id?: string;
  }): Promise<{
    data: LiquidacionFinal[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 50;
    const skip = (page - 1) * limit;

    const where: { alquiler_id?: string; reserva_id?: string } = {};
    if (query?.alquiler_id) where.alquiler_id = query.alquiler_id;
    if (query?.reserva_id) where.reserva_id = query.reserva_id;

    const [data, total] = await this.repo.findAndCount({
      where,
      skip,
      take: limit,
      order: { fecha_creacion: 'DESC' },
    });

    return { data, total, page, limit };
  }

  async remove(entity: LiquidacionFinal): Promise<void> {
    await this.repo.remove(entity);
  }

  async findOneOrFail(id: string): Promise<LiquidacionFinal> {
    const entity = await this.findById(id);
    if (!entity) throw new NotFoundException('Liquidación no encontrada');
    return entity;
  }
}
