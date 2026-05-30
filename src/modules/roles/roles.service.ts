import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from 'src/modules/roles/entities/role.entity';
import { RolesEnum } from './enum/roles.enum';
import { Repository } from 'typeorm';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
  ) {}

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

    // Recorrer roles
    for (const { nombre, codigo, nivel_permiso, descripcion } of roles) {
      const exists = await this.rolesRepository.findOne({
        where: { nombre },
      });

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
    // Buscar rol por nombre
    return this.rolesRepository.findOne({
      where: { nombre: name },
    });
  }

  async findAll() {
    return this.rolesRepository.find();
  }
}
