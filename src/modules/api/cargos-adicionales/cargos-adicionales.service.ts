import { Injectable } from '@nestjs/common';
import { CargosAdicionalesRepository } from 'src/modules/database/cargos-adicionales.repository';
import { CargoAdicional } from 'src/database/entities/cargo-adicional.entity';
import { CreateCargoAdicionalDto } from './dto/create-cargo-adicional.dto';
import { UpdateCargoAdicionalDto } from './dto/update-cargo-adicional.dto';

@Injectable()
export class CargosAdicionalesService {
  constructor(private readonly repo: CargosAdicionalesRepository) {}

  async create(dto: CreateCargoAdicionalDto): Promise<CargoAdicional> {
    const entity = this.repo.create({
      alquiler_id: dto.alquiler_id,
      devolucion_id: dto.devolucion_id ?? null,
      tipo_cargo: dto.tipo_cargo,
      descripcion: dto.descripcion,
      cantidad: dto.cantidad ?? 1,
      precio_unitario: dto.precio_unitario ?? 0,
      monto: dto.monto ?? 0,
      estado: dto.estado ?? 'PENDIENTE',
    });
    return this.repo.save(entity);
  }

  async findAll(query?: {
    page?: number;
    limit?: number;
    alquiler_id?: string;
  }) {
    return this.repo.findAll(query);
  }

  async findOne(id: string): Promise<CargoAdicional> {
    return this.repo.findOneOrFail(id);
  }

  async update(
    id: string,
    dto: UpdateCargoAdicionalDto,
  ): Promise<CargoAdicional> {
    const entity = await this.repo.findOneOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOneOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Cargo adicional eliminado' };
  }
}
