import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { Role } from 'src/database/entities/role.entity';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PerfilesService } from '../perfiles/perfiles.service';

@Injectable()
export class UsersService {

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,

    private readonly perfilesService: PerfilesService,
  ) {}

  private omitPassword(user: User): Omit<User, 'password_hash'> {
    const { password_hash, ...result } = user;
    return result;
  }

  async findByEmail(email: string) {
    return this.usersRepository.findOne({
      where: { email },
      relations: {
        role: true,
        perfil: true,
      },
    });
  }

  async create(data: Partial<User> | CreateUserDto) {
    if ('password' in data && data.password) {
      const { password, roleId, esta_activo, perfil_completado, ...rest } =
        data as CreateUserDto;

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
        esta_activo: esta_activo ?? true,
        perfil_completado: perfil_completado ?? false,
      });

      const saved = await this.usersRepository.save(user);
      await this.perfilesService.createBlankForUser(saved.id);

      return this.findOne(saved.id);
    }

    const saved = await this.usersRepository.save(data as Partial<User>);
    await this.perfilesService.createBlankForUser(saved.id);

    return this.findOne(saved.id);
  }

  async findAll() {
    const users = await this.usersRepository.find({
      relations: { role: true, perfil: true },
    });
    return users.map((user) => this.omitPassword(user));
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: { role: true, perfil: true },
    });
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    return this.omitPassword(user);
  }

  async updateLastLogin(id: string) {
    await this.usersRepository.update(id, { ultimo_login: new Date() });
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: { role: true, perfil: true },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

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
        const role = await this.rolesRepository.findOne({
          where: { id: dto.roleId },
        });
        if (!role) {
          throw new NotFoundException(`Rol con ID ${dto.roleId} no encontrado`);
        }
        updateData.role = role;
      }
    }

    if (dto.esta_activo !== undefined) {
      updateData.esta_activo = dto.esta_activo;
    }

    if (dto.perfil_completado !== undefined) {
      updateData.perfil_completado = dto.perfil_completado;
    }

    const updatedUser = this.usersRepository.merge(user, updateData);
    await this.usersRepository.save(updatedUser);

    return this.findOne(id);
  }

  async remove(id: string) {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    await this.usersRepository.remove(user);
    return { message: 'Usuario eliminado exitosamente' };
  }
}
