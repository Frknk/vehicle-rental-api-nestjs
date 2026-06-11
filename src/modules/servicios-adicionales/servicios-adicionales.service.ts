import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ServicioAdicional } from './entities/servicio-adicional.entity';
import { CreateServicioAdicionalDto } from './dto/create-servicio-adicional.dto';
import { UpdateServicioAdicionalDto } from './dto/update-servicio-adicional.dto';
import { ServiciosAdicionalesQueryDto } from './dto/servicios-adicionales-query.dto';

@Injectable()
export class ServiciosAdicionalesService {
  constructor(
    @InjectRepository(ServicioAdicional)
    private readonly repo: Repository<ServicioAdicional>,
  ) {}

  async create(dto: CreateServicioAdicionalDto): Promise<ServicioAdicional> {
    const entity = this.repo.create({
      nombre: dto.nombre,
      descripcion: dto.descripcion ?? null,
      precio: dto.precio,
      tipo_cobro: dto.tipo_cobro ?? 'DIARIO',
      esta_activo: dto.esta_activo ?? true,
    });
    return this.repo.save(entity);
  }

  async findAll(query?: ServiciosAdicionalesQueryDto) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 50;
    const skip = (page - 1) * limit;

    const qb = this.repo.createQueryBuilder('s').orderBy('s.nombre', 'ASC');

    if (query?.esta_activo !== undefined) {
      qb.andWhere('s.esta_activo = :activo', { activo: query.esta_activo });
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<ServicioAdicional> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity)
      throw new NotFoundException('Servicio adicional no encontrado');
    return entity;
  }

  async update(
    id: string,
    dto: UpdateServicioAdicionalDto,
  ): Promise<ServicioAdicional> {
    const entity = await this.findOne(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    await this.repo.remove(entity);
    return { message: 'Servicio adicional eliminado' };
  }
}
