import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Modulo } from 'src/modules/permisos/entities/modulo.entity';
import { Permiso } from 'src/modules/permisos/entities/permiso.entity';
import { Role } from 'src/modules/roles/entities/role.entity';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';
import {
  MODULOS_SEED,
  PERMISOS_POR_ROL,
  PERMISOS_SEED,
} from './constants/permisos.constants';

@Injectable()
export class PermisosService {
  constructor(
    @InjectRepository(Modulo)
    private readonly modulosRepository: Repository<Modulo>,

    @InjectRepository(Permiso)
    private readonly permisosRepository: Repository<Permiso>,

    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
  ) {}

  async seedPermisos(): Promise<void> {
    const modulosByCodigo = new Map<string, Modulo>();

    for (const item of MODULOS_SEED) {
      let modulo = await this.modulosRepository.findOne({
        where: { codigo: item.codigo },
      });
      if (!modulo) {
        modulo = await this.modulosRepository.save(
          this.modulosRepository.create(item),
        );
      }
      modulosByCodigo.set(item.codigo, modulo);
    }

    const permisosByCodigo = new Map<string, Permiso>();

    for (const item of PERMISOS_SEED) {
      const modulo = modulosByCodigo.get(item.moduloCodigo);
      if (!modulo) continue;

      let permiso = await this.permisosRepository.findOne({
        where: { codigo: item.codigo },
      });
      if (!permiso) {
        permiso = await this.permisosRepository.save(
          this.permisosRepository.create({
            codigo: item.codigo,
            accion: item.accion,
            descripcion: item.descripcion,
            modulo_id: modulo.id,
          }),
        );
      }
      permisosByCodigo.set(item.codigo, permiso);
    }

    for (const [rolNombre, codigos] of Object.entries(PERMISOS_POR_ROL)) {
      const role = await this.rolesRepository.findOne({
        where: { nombre: rolNombre },
      });
      if (!role) continue;

      const permisos = codigos
        .map((c) => permisosByCodigo.get(c))
        .filter((p): p is Permiso => !!p);

      role.permisos = permisos;
      await this.rolesRepository.save(role);
    }
  }

  async getCodigosByRoleId(roleId: string): Promise<string[]> {
    const role = await this.rolesRepository.findOne({
      where: { id: roleId },
      relations: { permisos: true },
    });
    if (!role) return [];
    return role.permisos?.map((p) => p.codigo) ?? [];
  }

  async getCodigosByRoleName(roleName: string): Promise<string[]> {
    if (roleName === RolesEnum.SUPER_ADMIN) {
      return PERMISOS_SEED.map((p) => p.codigo);
    }
    return PERMISOS_POR_ROL[roleName] ?? [];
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
}
