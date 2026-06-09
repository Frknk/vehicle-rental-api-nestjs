import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { CreatePerfilDto } from './dto/create-perfil.dto';
import { UpdatePerfilDto } from './dto/update-perfil.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { AccessScopeService } from 'src/modules/permisos/access-scope.service';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';
import { DocumentoIdentidad } from 'src/modules/documentos-identidad/entities/documento-identidad.entity';

@Injectable()
export class PerfilesService {
  constructor(
    @InjectRepository(Perfil)
    private readonly perfilesRepository: Repository<Perfil>,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Empresa)
    private readonly empresasRepository: Repository<Empresa>,

    @InjectRepository(Sucursal)
    private readonly sucursalesRepository: Repository<Sucursal>,

    private readonly accessScope: AccessScopeService,
  ) {}

  private isPerfilCompleto(perfil: Perfil): boolean {
    return Boolean(
      perfil.nombres?.trim() &&
      perfil.apellido_paterno?.trim() &&
      perfil.telefono?.trim() &&
      perfil.direccion?.trim() &&
      perfil.dni?.trim(),
    );
  }

  async createBlankForUser(
    usuarioId: string,
    empresaId?: string | null,
    sucursalId?: string | null,
  ): Promise<Perfil> {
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

    let empresa: Empresa | null = null;
    if (empresaId) {
      empresa = await this.empresasRepository.findOne({
        where: { id: empresaId },
      });
      if (!empresa) {
        throw new NotFoundException(
          `Empresa con ID ${empresaId} no encontrada`,
        );
      }
    }

    let sucursal: Sucursal | null = null;
    if (sucursalId) {
      sucursal = await this.sucursalesRepository.findOne({
        where: { id: sucursalId },
      });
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

    const perfil = this.perfilesRepository.create({
      usuario_id: usuarioId,
      nombres: '',
      apellido_paterno: '',
      apellido_materno: '',
      empresa,
      sucursal,
    });

    return this.perfilesRepository.save(perfil);
  }

  async create(dto: CreatePerfilDto): Promise<Perfil> {
    const user = await this.usersRepository.findOne({
      where: { id: dto.usuario_id },
    });

    if (!user) {
      throw new NotFoundException(
        `Usuario con ID ${dto.usuario_id} no encontrado`,
      );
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
        throw new NotFoundException(
          `Empresa con ID ${dto.empresa_id} no encontrada`,
        );
      }
    }

    const perfil = this.perfilesRepository.create({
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
      cargo: dto.cargo ?? null,
      empresa,
    });

    const saved = await this.perfilesRepository.save(perfil);

    await this.usersRepository.update(dto.usuario_id, {
      perfil_completado: this.isPerfilCompleto(saved),
    });

    return this.findOne(saved.id);
  }

  async findAll(actor: AuthUser): Promise<Perfil[]> {
    const qb = this.perfilesRepository
      .createQueryBuilder('perfil')
      .leftJoinAndSelect('perfil.usuario', 'usuario')
      .leftJoinAndSelect('usuario.role', 'role')
      .leftJoinAndSelect('perfil.empresa', 'empresa');

    // Regla: ADMIN y EMPLEADO solo ven su propio perfil.
    if (actor.role === RolesEnum.ADMIN) {
      const empresaId = this.accessScope.requireEmpresaAsignada(actor);
      qb.where(
        '(perfil.usuario_id = :usuarioId OR (role.nombre = :empleadoRole AND empresa.id = :empresaId))',
        {
          usuarioId: actor.id,
          empleadoRole: RolesEnum.EMPLEADO,
          empresaId,
        },
      );
    } else if (
      actor.role === RolesEnum.EMPLEADO ||
      actor.role === RolesEnum.CLIENTE
    ) {
      qb.where('perfil.usuario_id = :usuarioId', { usuarioId: actor.id });
    }

    return qb.getMany();
  }

  async findOne(id: string, actor?: AuthUser): Promise<Perfil> {
    let perfil = await this.perfilesRepository.findOne({
      where: { id },
      relations: { usuario: { role: true }, empresa: true },
    });

    if (!perfil) {
      perfil = await this.perfilesRepository.findOne({
        where: { usuario_id: id },
        relations: { usuario: { role: true }, empresa: true },
      });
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
    return this.perfilesRepository.findOne({
      where: { usuario_id: usuarioId },
      relations: { empresa: true },
    });
  }

  async update(
    id: string,
    dto: UpdatePerfilDto,
    actor: AuthUser,
  ): Promise<Perfil> {
    const perfil = await this.findOne(id, actor);
    this.accessScope.assertPerfilWritable(actor, perfil);

    // Regla: ADMIN puede mantener su empresa; EMPLEADO no puede cambiar la empresa.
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
        const empresa = await this.empresasRepository.findOne({
          where: { id: dto.empresa_id },
        });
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
    if (dto.cargo !== undefined) perfil.cargo = dto.cargo;

    await this.perfilesRepository.save(perfil);

    await this.usersRepository.update(perfil.usuario_id, {
      perfil_completado: this.isPerfilCompleto(perfil),
    });

    return this.findOne(perfil.id, actor);
  }

  obtenerEstadoValidacion(
    perfil: Perfil,
    docs: DocumentoIdentidad[],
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

    const frontalAprobado = docs.some(
      (d) =>
        d.tipo_documento === 'DNI_FRONTAL' &&
        d.estado_validacion === 'APROBADO',
    );
    const reversoAprobado = docs.some(
      (d) =>
        d.tipo_documento === 'DNI_REVERSO' &&
        d.estado_validacion === 'APROBADO',
    );
    const licenciaOk = docs.some(
      (d) => d.tipo_documento === 'DNI_FRONTAL' && d.tiene_licencia === true,
    );
    const licenciaValidada = docs.some(
      (d) => d.tipo_documento === 'DNI_FRONTAL' && d.licencia_validada === true,
    );

    let progresoDocs = 0;
    if (frontalAprobado) progresoDocs += 40;
    if (reversoAprobado) progresoDocs += 40;
    if (licenciaOk && licenciaValidada) progresoDocs += 20;

    if (!frontalAprobado)
      mensajes.push('Debe subir y validar el frontal de su DNI');
    if (!reversoAprobado)
      mensajes.push('Debe subir y validar el reverso de su DNI');
    if (frontalAprobado && licenciaValidada && !licenciaOk) {
      mensajes.push('Usted no cuenta con una licencia de conducir');
    }
    if (frontalAprobado && !licenciaValidada) {
      mensajes.push('No se ha podido validar su licencia de conducir');
    }

    return {
      mensajes,
      progreso_perfil: progresoPerfil,
      progreso_docs: progresoDocs,
      progreso_total: Math.round(progresoPerfil * 0.5 + progresoDocs * 0.5),
    };
  }
}
