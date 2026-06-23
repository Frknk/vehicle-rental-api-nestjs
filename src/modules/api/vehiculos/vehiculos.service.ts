import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { CategoriaVehiculo } from 'src/database/entities/categoria-vehiculo.entity';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { UpdateVehiculoDto } from './dto/update-vehiculo.dto';
import { VehiculosQueryDto } from './dto/vehiculos-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { FleetScopeService } from 'src/modules/database/fleet-scope.service';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';
import { RolesEnum } from 'src/database/enums/roles.enum';
import { VehiculoEstado } from 'src/database/enums/vehiculo-estado.enum';
import { Empresa } from 'src/database/entities/empresa.entity';
import { VehiculosRepository } from 'src/modules/database/vehiculos.repository';

@Injectable()
export class VehiculosService {
  constructor(
    private readonly vehiculoRepo: VehiculosRepository,
    private readonly fleetScope: FleetScopeService,
    private readonly accessScope: AccessScopeService,
  ) {}

  private async assertCategoriaExists(id: string): Promise<CategoriaVehiculo> {
    const cat = await this.vehiculoRepo.findCategoriaById(id);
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

    const vehiculo = this.vehiculoRepo.create({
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
    });

    return this.vehiculoRepo.save(vehiculo);
  }

  async findAll(query: VehiculosQueryDto | undefined, actor?: AuthUser | null) {
    return this.vehiculoRepo.findAllWithFilters(query, actor);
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

    const updated = this.vehiculoRepo.merge(vehiculo, rest);
    return this.vehiculoRepo.save(updated);
  }

  async remove(id: string, actor: AuthUser) {
    if (actor.role === RolesEnum.EMPLEADO) {
      throw new ForbiddenException('No puedes eliminar vehículos');
    }

    const vehiculo = await this.fleetScope.findVehiculoOrFail(id);
    this.fleetScope.assertVehiculoWritable(actor, vehiculo);
    await this.vehiculoRepo.remove(vehiculo);
    return { message: 'Vehículo eliminado exitosamente' };
  }
}
