import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoriaVehiculo } from 'src/modules/categorias-vehiculos/entities/categoria-vehiculo.entity';
import { CreateCategoriaVehiculoDto } from './dto/create-categoria-vehiculo.dto';
import { UpdateCategoriaVehiculoDto } from './dto/update-categoria-vehiculo.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { FleetScopeService } from 'src/modules/permisos/fleet-scope.service';
import { AccessScopeService } from 'src/modules/permisos/access-scope.service';

@Injectable()
export class CategoriasVehiculosService {
  constructor(
    @InjectRepository(CategoriaVehiculo)
    private readonly categoriaRepository: Repository<CategoriaVehiculo>,

    private readonly fleetScope: FleetScopeService,
    private readonly accessScope: AccessScopeService,
  ) {}

  async seedDefaults(): Promise<void> {
    const defaults = [
      {
        nombre: 'Económico',
        descripcion:
          'Vehículos compactos de bajo consumo, ideales para ciudad y ahorro de combustible',
        precio_diario_base: 89,
        tarifa_km_extra: 0.5,
      },
      {
        nombre: 'Sedán',
        descripcion:
          'Confort interurbano, perfecto para viajes de trabajo o familiares',
        precio_diario_base: 129,
        tarifa_km_extra: 0.6,
      },
      {
        nombre: 'SUV',
        descripcion: 'Familia y viajes con equipaje, gran espacio y seguridad',
        precio_diario_base: 189,
        tarifa_km_extra: 0.75,
      },
      {
        nombre: 'Pickup',
        descripcion: 'Carga ligera y aventura, ideal para terrenos difíciles',
        precio_diario_base: 199,
        tarifa_km_extra: 0.8,
      },
      {
        nombre: 'Luxury',
        descripcion: 'Segmento premium, máxima calidad y confort',
        precio_diario_base: 299,
        tarifa_km_extra: 1.0,
      },
    ];

    for (const item of defaults) {
      const exists = await this.categoriaRepository.findOne({
        where: { nombre: item.nombre },
      });
      if (!exists) {
        await this.categoriaRepository.save(
          this.categoriaRepository.create(item),
        );
      }
    }
  }

  async create(dto: CreateCategoriaVehiculoDto, actor: AuthUser) {
    this.fleetScope.assertCanManageCategorias(actor);
    const categoria = this.categoriaRepository.create({
      ...dto,
      tarifa_km_extra: dto.tarifa_km_extra ?? 0,
    });
    return this.categoriaRepository.save(categoria);
  }

  async findAll(query: PaginationQueryDto | undefined) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.categoriaRepository.findAndCount({
      skip,
      take: limit,
      order: { nombre: 'ASC' },
    });

    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const row = await this.categoriaRepository.findOne({ where: { id } });
    return this.accessScope.ensureFound(
      row,
      `Categoría con ID ${id} no encontrada`,
    );
  }

  async update(id: string, dto: UpdateCategoriaVehiculoDto, actor: AuthUser) {
    this.fleetScope.assertCanManageCategorias(actor);
    const categoria = await this.findOne(id);
    const updated = this.categoriaRepository.merge(categoria, dto);
    return this.categoriaRepository.save(updated);
  }

  async remove(id: string, actor: AuthUser) {
    this.fleetScope.assertCanManageCategorias(actor);
    const categoria = await this.findOne(id);
    await this.categoriaRepository.remove(categoria);
    return { message: 'Categoría eliminada exitosamente' };
  }
}
