import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoriaVehiculo } from 'src/database/entities/categoria-vehiculo.entity';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

@Injectable()
export class CategoriasVehiculosRepository {
  constructor(
    @InjectRepository(CategoriaVehiculo)
    private readonly categoriaRepo: Repository<CategoriaVehiculo>,
  ) {}

  async findAll(query: PaginationQueryDto | undefined): Promise<{
    data: CategoriaVehiculo[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.categoriaRepo.findAndCount({
      skip,
      take: limit,
      order: { nombre: 'ASC' },
    });

    return { data, total, page, limit };
  }

  async findById(id: string): Promise<CategoriaVehiculo | null> {
    return this.categoriaRepo.findOne({ where: { id } });
  }

  async findByName(nombre: string): Promise<CategoriaVehiculo | null> {
    return this.categoriaRepo.findOne({ where: { nombre } });
  }

  async save(entity: CategoriaVehiculo): Promise<CategoriaVehiculo> {
    return this.categoriaRepo.save(entity);
  }

  create(entityLike: Partial<CategoriaVehiculo>): CategoriaVehiculo {
    return this.categoriaRepo.create(entityLike);
  }

  merge(
    target: CategoriaVehiculo,
    source: Partial<CategoriaVehiculo>,
  ): CategoriaVehiculo {
    return this.categoriaRepo.merge(target, source);
  }

  async remove(entity: CategoriaVehiculo): Promise<CategoriaVehiculo> {
    return this.categoriaRepo.remove(entity);
  }
}
