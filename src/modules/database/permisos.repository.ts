import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Modulo } from 'src/database/entities/modulo.entity';
import { Permiso } from 'src/database/entities/permiso.entity';
import { Role } from 'src/database/entities/role.entity';
import {
  PERMISOS_SEED,
  PERMISOS_POR_ROL,
} from 'src/modules/api/permisos/constants/permisos.constants';
import { RolesEnum } from 'src/database/enums/roles.enum';
import { MODULOS_SEED } from 'src/modules/api/permisos/constants/permisos.constants';

@Injectable()
export class PermisosRepository {
  constructor(
    @InjectRepository(Modulo)
    private readonly moduloRepo: Repository<Modulo>,

    @InjectRepository(Permiso)
    private readonly permisoRepo: Repository<Permiso>,

    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  async findModuloByCodigo(codigo: string): Promise<Modulo | null> {
    return this.moduloRepo.findOne({ where: { codigo } });
  }

  async createModulo(data: Partial<Modulo>): Promise<Modulo> {
    return this.moduloRepo.save(this.moduloRepo.create(data));
  }

  async findPermisoByCodigo(codigo: string): Promise<Permiso | null> {
    return this.permisoRepo.findOne({ where: { codigo } });
  }

  async createPermiso(data: Partial<Permiso>): Promise<Permiso> {
    return this.permisoRepo.save(this.permisoRepo.create(data));
  }

  async findRoleById(id: string): Promise<Role | null> {
    return this.roleRepo.findOne({
      where: { id },
      relations: { permisos: true },
    });
  }

  async findRoleByNombre(nombre: string): Promise<Role | null> {
    return this.roleRepo.findOne({ where: { nombre } });
  }

  async saveRole(role: Role): Promise<Role> {
    return this.roleRepo.save(role);
  }

  async getPermisosCodigosByRoleId(roleId: string): Promise<string[]> {
    const role = await this.roleRepo.findOne({
      where: { id: roleId },
      relations: { permisos: true },
    });
    if (!role) return [];
    return role.permisos?.map((p) => p.codigo) ?? [];
  }

  getPermisosCodigosByRoleName(roleName: string): string[] {
    if (roleName === RolesEnum.SUPER_ADMIN) {
      return PERMISOS_SEED.map((p) => p.codigo);
    }
    return PERMISOS_POR_ROL[roleName] ?? [];
  }

  async seedPermisos(): Promise<void> {
    const modulosByCodigo = new Map<string, Modulo>();

    for (const item of MODULOS_SEED) {
      let modulo = await this.findModuloByCodigo(item.codigo);
      if (!modulo) {
        modulo = await this.createModulo(item);
      }
      modulosByCodigo.set(item.codigo, modulo);
    }

    const permisosByCodigo = new Map<string, Permiso>();

    for (const item of PERMISOS_SEED) {
      const modulo = modulosByCodigo.get(item.moduloCodigo);
      if (!modulo) continue;

      let permiso = await this.findPermisoByCodigo(item.codigo);
      if (!permiso) {
        permiso = await this.createPermiso({
          codigo: item.codigo,
          accion: item.accion,
          descripcion: item.descripcion,
          modulo_id: modulo.id,
        });
      }
      permisosByCodigo.set(item.codigo, permiso);
    }

    for (const [rolNombre, codigos] of Object.entries(PERMISOS_POR_ROL)) {
      const role = await this.findRoleByNombre(rolNombre);
      if (!role) continue;

      const permisos = codigos
        .map((c) => permisosByCodigo.get(c))
        .filter((p): p is Permiso => !!p);

      role.permisos = permisos;
      await this.saveRole(role);
    }
  }
}
