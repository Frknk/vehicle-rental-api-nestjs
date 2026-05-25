import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from './role.entity';
import { RolesEnum } from './enum/roles.enum';
import { Repository } from 'typeorm';

@Injectable()
export class RolesService {

    constructor (
        @InjectRepository(Role)

        // Repositorio de la entidad Role
        private readonly rolesRepository: Repository<Role>
    ) {}

    async seedRoles() {

        // Lista de roles iniciales del sistema
        const roles = [
            { nombre: RolesEnum.SUPER_ADMIN, descripcion: 'Control total del sistema' },
            { nombre: RolesEnum.ADMIN, descripcion: 'Administrador de Empresas' },
            { nombre: RolesEnum.EMPLEADO, descripcion: 'Empleado operativo' },
            { nombre: RolesEnum.CLIENTE, descripcion: 'Cliente final' },
        ];

        // Recorrer roles
        for (const { nombre, descripcion } of roles) {

            // Verificar si el rol ya existe
            const exists = await this.rolesRepository.findOne({
                where: { nombre }
            });

            // Crear rol si no existe
            if (!exists){

                await this.rolesRepository.save(
                    {
                        nombre,
                        descripcion,
                    }
                );
            }
        }
    }

    async findByName(name: string) {

        // Buscar rol por nombre
        return this.rolesRepository.findOne({
            where: { nombre: name }
        });
    }
}