import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UsersService {

    constructor(

        // Inyectar repositorio de usuarios
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
    ){}

    async findByEmail(email: string) {

        // Buscar usuario por email
        return this.usersRepository.findOne({

            // Condición de búsqueda
            where: { email },

            // Relaciones que se cargarán
            relations: {
                role: true,
            },
        });
    }

    async create(data: Partial<User>) {

        // Crear y guardar usuario
        return this.usersRepository.save(data);
    }
}