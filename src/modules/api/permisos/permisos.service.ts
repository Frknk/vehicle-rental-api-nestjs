import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { PermisosRepository } from 'src/modules/database/permisos.repository';
import { Permiso } from 'src/database/entities/permiso.entity';
import { Role } from 'src/database/entities/role.entity';
import { RolesEnum } from 'src/database/enums/roles.enum';
import { CreatePermisoDto } from './dto/create-permiso.dto';
import { UpdatePermisoDto } from './dto/update-permiso.dto';

@Injectable()
export class PermisosService {
  constructor(
    private readonly permisosRepository: PermisosRepository,
    @InjectRepository(Permiso)
    private readonly permisoRepo: Repository<Permiso>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  async seedPermisos(): Promise<void> {
    await this.permisosRepository.seedPermisos();
  }

  async getCodigosByRoleId(roleId: string): Promise<string[]> {
    return this.permisosRepository.getPermisosCodigosByRoleId(roleId);
  }

  async getCodigosByRoleName(roleName: string): Promise<string[]> {
    return this.permisosRepository.getPermisosCodigosByRoleName(roleName);
  }

  roleHasPermission(
    roleName: string,
    codigos: string[],
    granted: string[],
  ): boolean {
    if (roleName === RolesEnum.SUPER_ADMIN) {
      return true;
    }
    return codigos.every((c) => granted.includes(c));
  }

  async create(dto: CreatePermisoDto): Promise<Permiso> {
    const exists = await this.permisoRepo.findOne({
      where: { codigo: dto.codigo },
    });
    if (exists) {
      throw new ConflictException(
        `Ya existe un permiso con el código ${dto.codigo}`,
      );
    }
    return this.permisoRepo.save(this.permisoRepo.create(dto));
  }

  async findAll(): Promise<Permiso[]> {
    return this.permisoRepo.find({
      relations: { modulo: true },
      order: { codigo: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Permiso> {
    const permiso = await this.permisoRepo.findOne({
      where: { id },
      relations: { modulo: true },
    });
    if (!permiso) {
      throw new NotFoundException(`Permiso con ID ${id} no encontrado`);
    }
    return permiso;
  }

  async update(id: string, dto: UpdatePermisoDto): Promise<Permiso> {
    const permiso = await this.findOne(id);
    if (dto.codigo && dto.codigo !== permiso.codigo) {
      const exists = await this.permisoRepo.findOne({
        where: { codigo: dto.codigo },
      });
      if (exists) {
        throw new ConflictException(
          `Ya existe un permiso con el código ${dto.codigo}`,
        );
      }
    }
    Object.assign(permiso, dto);
    return this.permisoRepo.save(permiso);
  }

  async remove(id: string): Promise<void> {
    const permiso = await this.findOne(id);
    await this.permisoRepo.remove(permiso);
  }

  async getPermisosByRole(roleId: string): Promise<Permiso[]> {
    const role = await this.roleRepo.findOne({
      where: { id: roleId },
      relations: { permisos: { modulo: true } },
    });
    if (!role) {
      throw new NotFoundException(`Rol con ID ${roleId} no encontrado`);
    }
    return role.permisos ?? [];
  }

  async assignPermisosToRole(
    roleId: string,
    permisoIds: string[],
  ): Promise<void> {
    const role = await this.roleRepo.findOne({
      where: { id: roleId },
      relations: { permisos: true },
    });
    if (!role) {
      throw new NotFoundException(`Rol con ID ${roleId} no encontrado`);
    }
    const permisos = await this.permisoRepo.find({
      where: { id: In(permisoIds) },
    });
    role.permisos = permisos;
    await this.roleRepo.save(role);
  }

  async addPermisoToRole(roleId: string, permisoId: string): Promise<void> {
    const role = await this.roleRepo.findOne({
      where: { id: roleId },
      relations: { permisos: true },
    });
    if (!role) {
      throw new NotFoundException(`Rol con ID ${roleId} no encontrado`);
    }
    const permiso = await this.permisoRepo.findOne({
      where: { id: permisoId },
    });
    if (!permiso) {
      throw new NotFoundException(`Permiso con ID ${permisoId} no encontrado`);
    }
    if (!role.permisos) {
      role.permisos = [];
    }
    const alreadyAssigned = role.permisos.some((p) => p.id === permisoId);
    if (!alreadyAssigned) {
      role.permisos.push(permiso);
      await this.roleRepo.save(role);
    }
  }

  async removePermisoFromRole(
    roleId: string,
    permisoId: string,
  ): Promise<void> {
    const role = await this.roleRepo.findOne({
      where: { id: roleId },
      relations: { permisos: true },
    });
    if (!role) {
      throw new NotFoundException(`Rol con ID ${roleId} no encontrado`);
    }
    role.permisos = (role.permisos ?? []).filter((p) => p.id !== permisoId);
    await this.roleRepo.save(role);
  }
}
