import { BadRequestException, Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UsersService } from 'src/modules/users/users.service';
import { RolesService } from 'src/modules/roles/roles.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {

  constructor(
    private readonly usersService: UsersService,
    private readonly rolesService: RolesService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {

    // Buscar si el email ya existe
    const exists = await this.usersService.findByEmail(
      dto.email
    );

    // Validar email duplicado
    if (exists) {
      throw new BadRequestException(
        'El email ya existe'
      );
    }

    // Encriptar contraseña
    const password_hash = await bcrypt.hash(
      dto.password,
      10,
    );

    // Buscar rol por defecto
    const role = await this.rolesService.findByName(
      'cliente',
    );

    // Validar existencia del rol
    if (!role) {
      throw new BadRequestException(
        'El rol no existe'
      );
    }

    // Crear usuario
    const user = await this.usersService.create({
      email: dto.email,
      password_hash,
      role,
    });

    // Retornar respuesta
    return {
      message: "Usuario registrado",
      user,
    }
  }

  async login(dto: LoginDto) {

    // Buscar usuario por email
    const user = await this.usersService.findByEmail(
      dto.email
    );

    // Validar existencia
    if (!user) {
      throw new BadRequestException(
        'Credenciales inválidas'
      );
    }

    // Comparar contraseña
    const passwordMatch = await bcrypt.compare(
      dto.password,
      user.password_hash,
    );

    // Validar contraseña incorrecta
    if (!passwordMatch) {
      throw new BadRequestException(
        'Credenciales inválidas'
      );
    }

    // Payload del JWT
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role?.nombre,
    };

    // Generar token JWT
    const token = await this.jwtService.signAsync(
      payload,
    );

    // Retornar respuesta
    return {
      message: 'Login correcto',
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role?.nombre,
      },
    };
  }
}
