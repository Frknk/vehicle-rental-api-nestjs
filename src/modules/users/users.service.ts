import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { Role } from 'src/database/entities/role.entity';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
  ) {}

  async findByEmail(email: string) {
    return this.usersRepository.findOne({
      where: { email },
      relations: {
        role: true,
      },
    });
  }

  // Soporta tanto creación interna (con partial User y password_hash) como por DTO externo (con password plano)
  async create(data: Partial<User> | CreateUserDto) {
    // Si viene de un DTO con password plano
    if ('password' in data && data.password) {
      const { password, roleId, ...rest } = data as CreateUserDto;
      
      // Validar duplicados
      const exists = await this.findByEmail(rest.email);
      if (exists) {
        throw new BadRequestException('El email ya está registrado');
      }

      const password_hash = await bcrypt.hash(password, 10);
      
      let role: Role | null = null;
      if (roleId) {
        role = await this.rolesRepository.findOne({ where: { id: roleId } });
        if (!role) {
          throw new NotFoundException(`Rol con ID ${roleId} no encontrado`);
        }
      }

      const user = this.usersRepository.create({
        ...rest,
        password_hash,
        role,
      });

      return this.usersRepository.save(user);
    }

    // Si viene de Auth (ya procesado)
    return this.usersRepository.save(data as Partial<User>);
  }

  async findAll() {
    return this.usersRepository.find({
      relations: { role: true },
      select: {
        id: true,
        email: true,
        role: {
          id: true,
          nombre: true,
          descripcion: true,
        },
      },
    });
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: { role: true },
    });
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.findOne(id);

    const updateData: Partial<User> = {};

    if (dto.email) {
      if (dto.email !== user.email) {
        const exists = await this.findByEmail(dto.email);
        if (exists) {
          throw new BadRequestException('El email ya está en uso');
        }
      }
      updateData.email = dto.email;
    }

    if (dto.password) {
      updateData.password_hash = await bcrypt.hash(dto.password, 10);
    }

    if (dto.roleId !== undefined) {
      if (dto.roleId === null) {
        updateData.role = null;
      } else {
        const role = await this.rolesRepository.findOne({ where: { id: dto.roleId } });
        if (!role) {
          throw new NotFoundException(`Rol con ID ${dto.roleId} no encontrado`);
        }
        updateData.role = role;
      }
    }

    const updatedUser = this.usersRepository.merge(user, updateData);
    const saved = await this.usersRepository.save(updatedUser);
    
    // Quitar password_hash del retorno
    const { password_hash, ...result } = saved;
    return result;
  }

  async remove(id: string) {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
    return { message: 'Usuario eliminado exitosamente' };
  }
}