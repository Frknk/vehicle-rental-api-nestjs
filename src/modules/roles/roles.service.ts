import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from './role.entity';
import { RolesEnum } from './enum/roles.enum';
import { Repository } from 'typeorm';


@Injectable()
export class RolesService {
    constructor (
        @InjectRepository(Role)
        private readonly rolesRepository: Repository<Role>
    ) {}

    async seedRoles() {
        const roles = [
            { nombre: RolesEnum.SUPER_ADMIN, descripcion: 'Control total del sistema' },
            { nombre: RolesEnum.ADMIN, descripcion: 'Administrador de Empresas' },
            { nombre: RolesEnum.EMPLEADO, descripcion: 'Empleado operativo' },
            { nombre: RolesEnum.CLIENTE, descripcion: 'Cliente final' },
        ];

        for (const { nombre, descripcion } of roles) {
            const exists = await this.rolesRepository.findOne({ where: { nombre } });
            if (!exists){
                await this.rolesRepository.save(
                    {
                        nombre,
                        descripcion,
                    }
                );
                console.log("Roles sembrados correctamente");
            }
        }
    }
}