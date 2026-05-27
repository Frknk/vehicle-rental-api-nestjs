import { BadRequestException, Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UsersService } from 'src/modules/users/users.service';
import { RolesService } from 'src/modules/roles/roles.service';
import { JwtService } from '@nestjs/jwt';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {

  constructor(
    private readonly usersService: UsersService,
    private readonly rolesService: RolesService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {

    const exists = await this.usersService.findByEmail(
      dto.email,
    );

    if (exists) {
      throw new BadRequestException(
        'El email ya existe',
      );
    }

    const password_hash = await bcrypt.hash(
      dto.password,
      10,
    );

    const role = await this.rolesService.findByName(
      RolesEnum.CLIENTE,
    );

    if (!role) {
      throw new BadRequestException(
        'El rol no existe',
      );
    }

    const user = await this.usersService.create({
      email: dto.email,
      password_hash,
      role,
    });

    return {
      message: 'Usuario registrado',
      user,
    };
  }

  async login(dto: LoginDto) {

    const user = await this.usersService.findByEmail(
      dto.email,
    );

    if (!user) {
      throw new BadRequestException(
        'Credenciales inválidas',
      );
    }

    const passwordMatch = await bcrypt.compare(
      dto.password,
      user.password_hash,
    );

    if (!passwordMatch) {
      throw new BadRequestException(
        'Credenciales inválidas',
      );
    }

    await this.usersService.updateLastLogin(user.id);

    const payload = {
      sub: user.id,
      email: user.email,
      roleId: user.role?.id,
      role: user.role?.nombre,
      empresaId: user.perfil?.empresa?.id ?? null,
    };

    const token = await this.jwtService.signAsync(
      payload,
    );

    const { password_hash, ...userWithoutPassword } = user;

    return {
      message: 'Login correcto',
      access_token: token,
      user: {
        id: userWithoutPassword.id,
        email: userWithoutPassword.email,
        role: userWithoutPassword.role?.nombre,
        perfil_completado: userWithoutPassword.perfil_completado,
        esta_activo: userWithoutPassword.esta_activo,
        ultimo_login: new Date(),
        perfil: userWithoutPassword.perfil,
      },
    };
  }
}
