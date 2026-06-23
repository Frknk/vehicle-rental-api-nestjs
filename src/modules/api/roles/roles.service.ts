import { Injectable } from '@nestjs/common';
import { RolesRepository } from 'src/modules/database/roles.repository';
import { RolesEnum } from 'src/database/enums/roles.enum';

@Injectable()
export class RolesService {
  constructor(private readonly rolesRepository: RolesRepository) {}

  async seedRoles() {
    const roles = [
      {
        nombre: RolesEnum.SUPER_ADMIN,
        codigo: 'ADMIN_GENERAL',
        nivel_permiso: 4,
        descripcion: 'Control total del sistema',
      },
      {
        nombre: RolesEnum.ADMIN,
        codigo: 'ADMIN_EMPRESA',
        nivel_permiso: 3,
        descripcion: 'Administrador de Empresas',
      },
      {
        nombre: RolesEnum.EMPLEADO,
        codigo: 'EMPLEADO',
        nivel_permiso: 2,
        descripcion: 'Empleado operativo',
      },
      {
        nombre: RolesEnum.CLIENTE,
        codigo: 'CLIENTE',
        nivel_permiso: 1,
        descripcion: 'Cliente final',
      },
    ];

    for (const { nombre, codigo, nivel_permiso, descripcion } of roles) {
      const exists = await this.rolesRepository.findByName(nombre);

      if (!exists) {
        await this.rolesRepository.save({
          nombre,
          codigo,
          nivel_permiso,
          descripcion,
        });
      } else {
        await this.rolesRepository.update(exists.id, {
          codigo,
          nivel_permiso,
          descripcion,
        });
      }
    }
  }

  async findByName(name: string) {
    return this.rolesRepository.findByName(name);
  }

  async findAll() {
    return this.rolesRepository.findAll();
  }
}
