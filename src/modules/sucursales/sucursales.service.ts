import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { CreateSucursalDto } from './dto/create-sucursal.dto';
import { UpdateSucursalDto } from './dto/update-sucursal.dto';
import { SucursalesQueryDto } from './dto/sucursales-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { FleetScopeService } from 'src/modules/permisos/fleet-scope.service';
import { AccessScopeService } from 'src/modules/permisos/access-scope.service';

@Injectable()
export class SucursalesService {
  constructor(
    @InjectRepository(Sucursal)
    private readonly sucursalRepository: Repository<Sucursal>,

    private readonly fleetScope: FleetScopeService,
    private readonly accessScope: AccessScopeService,
  ) {}

  async create(dto: CreateSucursalDto, actor: AuthUser) {
    const empresaId = this.fleetScope.resolveEmpresaIdForSucursalCreate(
      actor,
      dto.empresa_id,
    );

    const sucursal = this.sucursalRepository.create({
      empresa: { id: empresaId } as Empresa,
      nombre: dto.nombre,
      direccion: dto.direccion,
      ciudad: dto.ciudad,
      telefono: dto.telefono ?? null,
      email: dto.email ?? null,
      esta_activa: dto.esta_activa ?? true,
    });

    return this.sucursalRepository.save(sucursal);
  }

  async findAll(
    query: SucursalesQueryDto | undefined,
    actor?: AuthUser | null,
  ) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const qb = this.sucursalRepository
      .createQueryBuilder('sucursal')
      .leftJoinAndSelect('sucursal.empresa', 'empresa')
      .orderBy('sucursal.nombre', 'ASC');

    this.fleetScope.applySucursalListScope(qb, actor);

    if (query?.empresa_id) {
      // CLIENTE puede filtrar por cualquier empresa (catálogo público)
      if (actor && !this.accessScope.isSuperAdmin(actor) && actor.role !== 'CLIENTE') {
        const empresaId = this.accessScope.requireEmpresaAsignada(actor);
        if (query.empresa_id !== empresaId) {
          throw new ForbiddenException('No puedes filtrar por otra empresa');
        }
      }
      qb.andWhere('sucursal.empresa_id = :filterEmpresaId', {
        filterEmpresaId: query.empresa_id,
      });
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string, actor?: AuthUser | null) {
    const sucursal = await this.fleetScope.findSucursalOrFail(id);
    this.fleetScope.assertSucursalReadable(actor, sucursal);
    return sucursal;
  }

  async update(id: string, dto: UpdateSucursalDto, actor: AuthUser) {
    const sucursal = await this.fleetScope.findSucursalOrFail(id);
    this.fleetScope.assertSucursalWritable(actor, sucursal);

    const updated = this.sucursalRepository.merge(sucursal, dto);
    return this.sucursalRepository.save(updated);
  }

  async remove(id: string, actor: AuthUser) {
    const sucursal = await this.fleetScope.findSucursalOrFail(id);
    this.fleetScope.assertSucursalWritable(actor, sucursal);
    await this.sucursalRepository.remove(sucursal);
    return { message: 'Sucursal eliminada exitosamente' };
  }
}
