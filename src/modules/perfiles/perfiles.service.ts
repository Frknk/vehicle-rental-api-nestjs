import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Perfil } from 'src/database/entities/perfil.entity';
import { User } from 'src/database/entities/user.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { CreatePerfilDto } from './dto/create-perfil.dto';
import { UpdatePerfilDto } from './dto/update-perfil.dto';

@Injectable()
export class PerfilesService {

  constructor(
    @InjectRepository(Perfil)
    private readonly perfilesRepository: Repository<Perfil>,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Empresa)
    private readonly empresasRepository: Repository<Empresa>,
  ) {}

  async createBlankForUser(usuarioId: string): Promise<Perfil> {
    const user = await this.usersRepository.findOne({
      where: { id: usuarioId },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${usuarioId} no encontrado`);
    }

    const existing = await this.perfilesRepository.findOne({
      where: { usuario_id: usuarioId },
    });

    if (existing) {
      throw new BadRequestException('El usuario ya tiene un perfil asociado');
    }

    const perfil = this.perfilesRepository.create({
      usuario_id: usuarioId,
      nombres: '',
      apellidos: '',
    });

    return this.perfilesRepository.save(perfil);
  }

  async create(dto: CreatePerfilDto): Promise<Perfil> {
    const user = await this.usersRepository.findOne({
      where: { id: dto.usuario_id },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${dto.usuario_id} no encontrado`);
    }

    const existing = await this.perfilesRepository.findOne({
      where: { usuario_id: dto.usuario_id },
    });

    if (existing) {
      throw new BadRequestException('El usuario ya tiene un perfil asociado');
    }

    let empresa: Empresa | null = null;
    if (dto.empresa_id) {
      empresa = await this.empresasRepository.findOne({
        where: { id: dto.empresa_id },
      });
      if (!empresa) {
        throw new NotFoundException(`Empresa con ID ${dto.empresa_id} no encontrada`);
      }
    }

    const perfil = this.perfilesRepository.create({
      usuario_id: dto.usuario_id,
      nombres: dto.nombres ?? '',
      apellidos: dto.apellidos ?? '',
      dni: dto.dni ?? null,
      telefono: dto.telefono ?? null,
      fecha_nacimiento: dto.fecha_nacimiento
        ? new Date(dto.fecha_nacimiento)
        : null,
      genero: dto.genero ?? null,
      direccion: dto.direccion ?? null,
      foto_url: dto.foto_url ?? null,
      cargo: dto.cargo ?? null,
      empresa,
    });

    const saved = await this.perfilesRepository.save(perfil);

    await this.usersRepository.update(dto.usuario_id, {
      perfil_completado: true,
    });

    return this.findOne(saved.id);
  }

  async findAll(): Promise<Perfil[]> {
    return this.perfilesRepository.find({
      relations: { usuario: true, empresa: true },
    });
  }

  async findOne(id: string): Promise<Perfil> {
    let perfil = await this.perfilesRepository.findOne({
      where: { id },
      relations: { usuario: true, empresa: true },
    });

    if (!perfil) {
      perfil = await this.perfilesRepository.findOne({
        where: { usuario_id: id },
        relations: { usuario: true, empresa: true },
      });
    }

    if (!perfil) {
      throw new NotFoundException(`Perfil con ID o Usuario ID ${id} no encontrado`);
    }

    return perfil;
  }

  async findByUsuarioId(usuarioId: string): Promise<Perfil | null> {
    return this.perfilesRepository.findOne({
      where: { usuario_id: usuarioId },
      relations: { empresa: true },
    });
  }

  async update(id: string, dto: UpdatePerfilDto): Promise<Perfil> {
    const perfil = await this.findOne(id);

    if (dto.empresa_id !== undefined) {
      if (dto.empresa_id === null) {
        perfil.empresa = null;
      } else {
        const empresa = await this.empresasRepository.findOne({
          where: { id: dto.empresa_id },
        });
        if (!empresa) {
          throw new NotFoundException(`Empresa con ID ${dto.empresa_id} no encontrada`);
        }
        perfil.empresa = empresa;
      }
    }

    if (dto.nombres !== undefined) perfil.nombres = dto.nombres;
    if (dto.apellidos !== undefined) perfil.apellidos = dto.apellidos;
    if (dto.dni !== undefined) perfil.dni = dto.dni;
    if (dto.telefono !== undefined) perfil.telefono = dto.telefono;
    if (dto.fecha_nacimiento !== undefined) {
      perfil.fecha_nacimiento = dto.fecha_nacimiento
        ? new Date(dto.fecha_nacimiento)
        : null;
    }
    if (dto.genero !== undefined) perfil.genero = dto.genero;
    if (dto.direccion !== undefined) perfil.direccion = dto.direccion;
    if (dto.foto_url !== undefined) perfil.foto_url = dto.foto_url;
    if (dto.cargo !== undefined) perfil.cargo = dto.cargo;

    await this.perfilesRepository.save(perfil);

    await this.usersRepository.update(perfil.usuario_id, {
      perfil_completado: true,
    });

    return this.findOne(id);
  }
}
