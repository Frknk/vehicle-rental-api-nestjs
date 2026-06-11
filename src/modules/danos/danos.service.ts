import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DanoAlquiler } from './entities/dano-alquiler.entity';
import { CreateDanoDto } from './dto/create-dano.dto';

@Injectable()
export class DanosService {
  constructor(
    @InjectRepository(DanoAlquiler)
    private readonly repository: Repository<DanoAlquiler>,
  ) {}

  async create(dto: CreateDanoDto): Promise<DanoAlquiler> {
    const entity = this.repository.create({
      alquiler: { id: dto.alquiler_id },
      descripcion: dto.descripcion,
      costo: dto.costo,
      foto_url: dto.foto_url ?? null,
    });
    return this.repository.save(entity);
  }

  async findByAlquiler(alquilerId: string): Promise<DanoAlquiler[]> {
    return this.repository.find({
      where: { alquiler_id: alquilerId },
      order: { fecha_creacion: 'DESC' },
    });
  }

  async aprobar(id: string): Promise<DanoAlquiler> {
    const entity = await this.repository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Daño no encontrado');
    entity.aprobado = true;
    return this.repository.save(entity);
  }

  async remove(id: string): Promise<void> {
    const entity = await this.repository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Daño no encontrado');
    await this.repository.remove(entity);
  }
}
