import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { Perfil } from 'src/database/entities/perfil.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { PerfilesRepository } from 'src/modules/database/perfiles.repository';
import { CreatePerfilDto } from './dto/create-perfil.dto';
import { UpdatePerfilDto } from './dto/update-perfil.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';
import { RolesEnum } from 'src/database/enums/roles.enum';
import { DocumentoUsuario } from 'src/database/entities/documento-usuario.entity';

@Injectable()
export class PerfilesService {
  constructor(
    private readonly perfilesRepository: PerfilesRepository,
    private readonly accessScope: AccessScopeService,
  ) {}

  async createBlankForUser(
    usuarioId: string,
    empresaId?: string | null,
    sucursalId?: string | null,
  ): Promise<Perfil> {
    const user = await this.perfilesRepository.findUserById(usuarioId);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${usuarioId} no encontrado`);
    }

    const existing = await this.perfilesRepository.findByUsuarioId(usuarioId);
    if (existing) {
      throw new BadRequestException('El usuario ya tiene un perfil asociado');
    }

    let empresa: Empresa | null = null;
    if (empresaId) {
      empresa = await this.perfilesRepository.findEmpresaById(empresaId);
      if (!empresa) {
        throw new NotFoundException(
          `Empresa con ID ${empresaId} no encontrada`,
        );
      }
    }

    let sucursal: any = null;
    if (sucursalId) {
      sucursal = await this.perfilesRepository.findSucursalById(sucursalId);
      if (!sucursal) {
        throw new NotFoundException(
          `Sucursal con ID ${sucursalId} no encontrada`,
        );
      }
      if (empresa && sucursal.empresa_id !== empresa.id) {
        throw new BadRequestException(
          'La sucursal no pertenece a la empresa del usuario',
        );
      }
    }

    return this.perfilesRepository.create({
      usuario_id: usuarioId,
      nombres: '',
      apellido_paterno: '',
      apellido_materno: '',
      empresa,
      sucursal,
    });
  }

  async create(dto: CreatePerfilDto): Promise<Perfil> {
    const user = await this.perfilesRepository.findUserById(dto.usuario_id);
    if (!user) {
      throw new NotFoundException(
        `Usuario con ID ${dto.usuario_id} no encontrado`,
      );
    }

    const existing = await this.perfilesRepository.findByUsuarioId(
      dto.usuario_id,
    );
    if (existing) {
      throw new BadRequestException('El usuario ya tiene un perfil asociado');
    }

    let empresa: Empresa | null = null;
    if (dto.empresa_id) {
      empresa = await this.perfilesRepository.findEmpresaById(dto.empresa_id);
      if (!empresa) {
        throw new NotFoundException(
          `Empresa con ID ${dto.empresa_id} no encontrada`,
        );
      }
    }

    const perfil = await this.perfilesRepository.create({
      usuario_id: dto.usuario_id,
      nombres: dto.nombres ?? '',
      apellido_paterno: dto.apellido_paterno ?? '',
      apellido_materno: dto.apellido_materno ?? '',
      dni: dto.dni ?? null,
      telefono: dto.telefono ?? null,
      fecha_nacimiento: dto.fecha_nacimiento
        ? new Date(dto.fecha_nacimiento)
        : null,
      genero: dto.genero ?? null,
      direccion: dto.direccion ?? null,
      foto_url: dto.foto_url ?? null,
      empresa,
    });
    return perfil;
  }

  async findAll(actor: AuthUser): Promise<Perfil[]> {
    return this.perfilesRepository.findAllScoped(actor);
  }

  async findOne(id: string, actor?: AuthUser): Promise<Perfil> {
    let perfil = await this.perfilesRepository.findById(id);

    if (!perfil) {
      perfil = await this.perfilesRepository.findByUsuarioId(id);
    }

    const found = this.accessScope.ensureFound(
      perfil,
      `Perfil con ID o Usuario ID ${id} no encontrado`,
    );

    if (actor) {
      this.accessScope.assertPerfilReadable(actor, found);
    }

    return found;
  }

  async findByUsuarioId(usuarioId: string): Promise<Perfil | null> {
    return this.perfilesRepository.findByUsuarioId(usuarioId);
  }

  async update(
    id: string,
    dto: UpdatePerfilDto,
    actor: AuthUser,
  ): Promise<Perfil> {
    const perfil = await this.findOne(id, actor);
    this.accessScope.assertPerfilWritable(actor, perfil);

    if (dto.empresa_id !== undefined) {
      const actualEmpresaId = perfil.empresa?.id ?? null;

      if (actor.role === RolesEnum.ADMIN) {
        if (dto.empresa_id === null) {
          throw new ForbiddenException('No puedes quitar tu empresa');
        }

        if (dto.empresa_id && dto.empresa_id !== actor.empresaId) {
          throw new BadRequestException(
            'No puedes asignar el perfil a otra empresa',
          );
        }
      } else if (actor.role !== RolesEnum.SUPER_ADMIN) {
        if ((dto.empresa_id ?? null) !== actualEmpresaId) {
          throw new ForbiddenException('No puedes cambiar tu empresa');
        }
      }
    }

    if (dto.empresa_id !== undefined) {
      if (dto.empresa_id === null) {
        perfil.empresa = null;
      } else {
        const empresa = await this.perfilesRepository.findEmpresaById(
          dto.empresa_id,
        );
        if (!empresa) {
          throw new NotFoundException(
            `Empresa con ID ${dto.empresa_id} no encontrada`,
          );
        }
        perfil.empresa = empresa;
      }
    }

    if (dto.nombres !== undefined) perfil.nombres = dto.nombres;
    if (dto.apellido_paterno !== undefined)
      perfil.apellido_paterno = dto.apellido_paterno;
    if (dto.apellido_materno !== undefined)
      perfil.apellido_materno = dto.apellido_materno;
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
    await this.perfilesRepository.save(perfil);

    return this.findOne(perfil.id, actor);
  }

  obtenerEstadoValidacion(
    perfil: Perfil,
    docs: DocumentoUsuario[],
  ): {
    mensajes: string[];
    progreso_perfil: number;
    progreso_docs: number;
    progreso_total: number;
  } {
    const mensajes: string[] = [];

    const camposPerfil = [
      perfil.nombres,
      perfil.apellido_paterno,
      perfil.apellido_materno,
      perfil.dni,
      perfil.telefono,
      perfil.direccion,
    ];
    const llenos = camposPerfil.filter((f) => f?.trim()).length;
    const progresoPerfil = Math.round((llenos / camposPerfil.length) * 100);

    const dniAprobado = docs.some(
      (d) => d.tipo_documento === 'DNI' && d.estado_validacion === 'APROBADO',
    );

    let progresoDocs = 0;
    if (dniAprobado) progresoDocs += 100;

    if (!dniAprobado) mensajes.push('Debe subir y validar su DNI');

    return {
      mensajes,
      progreso_perfil: progresoPerfil,
      progreso_docs: progresoDocs,
      progreso_total: Math.round(progresoPerfil * 0.5 + progresoDocs * 0.5),
    };
  }
}
