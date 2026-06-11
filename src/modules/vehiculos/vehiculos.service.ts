import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { CategoriaVehiculo } from 'src/modules/categorias-vehiculos/entities/categoria-vehiculo.entity';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { UpdateVehiculoDto } from './dto/update-vehiculo.dto';
import { VehiculosQueryDto } from './dto/vehiculos-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { FleetScopeService } from 'src/modules/permisos/fleet-scope.service';
import { AccessScopeService } from 'src/modules/permisos/access-scope.service';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';
import { VehiculoEstado } from './enum/vehiculo-estado.enum';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { SoatService } from 'src/modules/soat/soat.service';

@Injectable()
export class VehiculosService {
  constructor(
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepository: Repository<Vehiculo>,

    @InjectRepository(CategoriaVehiculo)
    private readonly categoriaRepository: Repository<CategoriaVehiculo>,

    private readonly fleetScope: FleetScopeService,
    private readonly accessScope: AccessScopeService,
    private readonly soatService: SoatService,
  ) {}

  private async assertCategoriaExists(id: string): Promise<CategoriaVehiculo> {
    const cat = await this.categoriaRepository.findOne({ where: { id } });
    return this.accessScope.ensureFound(
      cat,
      `Categoría con ID ${id} no encontrada`,
    );
  }

  private async resolveSucursalForVehiculoWrite(
    actor: AuthUser,
    sucursalId: string,
  ) {
    if (this.accessScope.isSuperAdmin(actor)) {
      return this.fleetScope.findSucursalOrFail(sucursalId);
    }

    if (actor.role === RolesEnum.ADMIN) {
      return this.fleetScope.resolveSucursalForActor(actor, sucursalId);
    }

    throw new ForbiddenException('No puedes registrar vehículos');
  }

  async create(dto: CreateVehiculoDto, actor: AuthUser) {
    if (actor.role === RolesEnum.EMPLEADO) {
      throw new ForbiddenException('No puedes crear vehículos');
    }

    await this.assertCategoriaExists(dto.categoria_id);
    const sucursal = await this.resolveSucursalForVehiculoWrite(
      actor,
      dto.sucursal_actual_id,
    );

    const placa = dto.placa.trim().toUpperCase();

    // const soatResponse = await this.soatService.consultar(placa);
    // if (!soatResponse.success || !soatResponse.data || soatResponse.data.estado !== 'ACTIVO') {
    //   throw new BadRequestException('El SOAT de la placa ingresada no está activo o no se pudo verificar');
    // }

    const vehiculo = this.vehiculoRepository.create({
      categoria: { id: dto.categoria_id } as CategoriaVehiculo,
      sucursal_actual: sucursal,
      empresa: { id: sucursal.empresa_id } as Empresa,
      placa,
      marca: dto.marca,
      modelo: dto.modelo,
      anio: dto.anio,
      color: dto.color,
      kilometraje: dto.kilometraje ?? 0,
      transmision: dto.transmision,
      combustible: dto.combustible,
      capacidad_pasajeros: dto.capacidad_pasajeros ?? 5,
      numero_puertas: dto.numero_puertas ?? 5,
      precio_diario_personalizado: dto.precio_diario_personalizado ?? null,
      estado: dto.estado ?? VehiculoEstado.DISPONIBLE,
      foto_url: dto.foto_url ?? null,
      // soat_vigente: soatResponse,
    });

    return this.vehiculoRepository.save(vehiculo);
  }

  async findAll(query: VehiculosQueryDto | undefined, actor?: AuthUser | null) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const qb = this.vehiculoRepository
      .createQueryBuilder('vehiculo')
      .leftJoinAndSelect('vehiculo.categoria', 'categoria')
      .leftJoinAndSelect('vehiculo.sucursal_actual', 'sucursal_actual')
      .leftJoinAndSelect('sucursal_actual.empresa', 'empresa')
      .orderBy('vehiculo.placa', 'ASC');

    this.fleetScope.applyVehiculoListScope(qb, actor);

    if (query?.estado) {
      qb.andWhere('vehiculo.estado = :estado', { estado: query.estado });
    }

    if (query?.empresa_id || query?.sucursal_id) {
      await this.fleetScope.applyVehiculoQueryFilters(qb, actor, {
        empresa_id: query.empresa_id,
        sucursal_id: query.sucursal_id,
      });
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string, actor?: AuthUser | null) {
    const vehiculo = await this.fleetScope.findVehiculoOrFail(id);
    this.fleetScope.assertVehiculoReadable(actor, vehiculo);
    return vehiculo;
  }

  async update(id: string, dto: UpdateVehiculoDto, actor: AuthUser) {
    if (actor.role === RolesEnum.EMPLEADO) {
      throw new ForbiddenException('No puedes editar vehículos');
    }

    const vehiculo = await this.fleetScope.findVehiculoOrFail(id);
    this.fleetScope.assertVehiculoWritable(actor, vehiculo);

    if (dto.categoria_id) {
      await this.assertCategoriaExists(dto.categoria_id);
    }

    if (dto.sucursal_actual_id) {
      vehiculo.sucursal_actual = await this.resolveSucursalForVehiculoWrite(
        actor,
        dto.sucursal_actual_id,
      );
      vehiculo.empresa = {
        id: vehiculo.sucursal_actual.empresa_id,
      } as Empresa;
    }

    if (dto.categoria_id) {
      await this.assertCategoriaExists(dto.categoria_id);
      vehiculo.categoria = { id: dto.categoria_id } as CategoriaVehiculo;
    }

    const { sucursal_actual_id: _s, categoria_id: _c, ...rest } = dto;

    if (rest.placa) {
      rest.placa = rest.placa.trim().toUpperCase();
    }

    // if (dto.placa && dto.placa.trim().toUpperCase() !== vehiculo.placa) {
    //   const soatResponse = await this.soatService.consultar(rest.placa!);
    //   if (!soatResponse.success || !soatResponse.data || soatResponse.data.estado !== 'ACTIVO') {
    //     throw new BadRequestException('El SOAT de la placa ingresada no está activo o no se pudo verificar');
    //   }
    //   vehiculo.soat_vigente = soatResponse;
    // }

    const updated = this.vehiculoRepository.merge(vehiculo, rest);
    return this.vehiculoRepository.save(updated);
  }

  async remove(id: string, actor: AuthUser) {
    if (actor.role === RolesEnum.EMPLEADO) {
      throw new ForbiddenException('No puedes eliminar vehículos');
    }

    const vehiculo = await this.fleetScope.findVehiculoOrFail(id);
    this.fleetScope.assertVehiculoWritable(actor, vehiculo);
    await this.vehiculoRepository.remove(vehiculo);
    return { message: 'Vehículo eliminado exitosamente' };
  }
}
