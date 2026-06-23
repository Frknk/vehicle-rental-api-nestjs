import { Injectable } from '@nestjs/common';
import { LiquidacionesRepository } from 'src/modules/database/liquidaciones.repository';
import { LiquidacionFinal } from 'src/database/entities/liquidacion-final.entity';
import { CreateLiquidacionDto } from './dto/create-liquidacion.dto';
import { UpdateLiquidacionDto } from './dto/update-liquidacion.dto';

@Injectable()
export class LiquidacionesService {
  constructor(private readonly repo: LiquidacionesRepository) {}

  async create(dto: CreateLiquidacionDto): Promise<LiquidacionFinal> {
    const entity = this.repo.create({
      alquiler_id: dto.alquiler_id,
      reserva_id: dto.reserva_id,
      monto_total_reserva: dto.monto_total_reserva ?? 0,
      monto_cargos_adicionales: dto.monto_cargos_adicionales ?? 0,
      monto_pagado_total: dto.monto_pagado_total ?? 0,
      saldo_final: dto.saldo_final ?? 0,
      estado: dto.estado ?? 'PENDIENTE',
      observaciones: dto.observaciones ?? null,
    });
    return this.repo.save(entity);
  }

  async findAll(query?: {
    page?: number;
    limit?: number;
    alquiler_id?: string;
    reserva_id?: string;
  }) {
    return this.repo.findAll(query);
  }

  async findOne(id: string): Promise<LiquidacionFinal> {
    return this.repo.findOneOrFail(id);
  }

  async update(
    id: string,
    dto: UpdateLiquidacionDto,
  ): Promise<LiquidacionFinal> {
    const entity = await this.repo.findOneOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOneOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Liquidación eliminada' };
  }
}
