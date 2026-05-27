import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Empresa } from 'src/database/entities/empresa.entity';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { AccessScopeService } from 'src/modules/permisos/access-scope.service';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';
import { Perfil } from 'src/database/entities/perfil.entity';

@Injectable()
export class EmpresaService {

  constructor(
    @InjectRepository(Empresa)
    private readonly empresaRepository: Repository<Empresa>,

    @InjectRepository(Perfil)
    private readonly perfilesRepository: Repository<Perfil>,

    private readonly accessScope: AccessScopeService,
  ) {}

  async create(dto: CreateEmpresaDto, actor: AuthUser) {
    this.accessScope.assertCanCreateEmpresa(actor);

    const empresa = await this.empresaRepository.save(
      this.empresaRepository.create(dto),
    );

    if (actor.role === RolesEnum.ADMIN && !actor.empresaId) {
      const perfil = await this.perfilesRepository.findOne({
        where: { usuario_id: actor.id },
      });
      if (perfil) {
        perfil.empresa = empresa;
        await this.perfilesRepository.save(perfil);
      }
    }

    return empresa;
  }

  async findAll(query: PaginationQueryDto | undefined, actor?: AuthUser) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    if (!actor) {
      const [data, total] = await this.empresaRepository.findAndCount({
        where: { esta_activa: true },
        skip,
        take: limit,
        order: { nombre: 'ASC' },
      });
      return { data, total, page, limit };
    }

    if (
      actor.role === RolesEnum.ADMIN ||
      actor.role === RolesEnum.EMPLEADO
    ) {
      const empresaId = this.accessScope.requireEmpresaAsignada(actor);
      const empresa = await this.empresaRepository.findOne({
        where: { id: empresaId },
      });
      this.accessScope.ensureFound(empresa, 'Empresa no encontrada');
      return {
        data: [empresa],
        total: 1,
        page: 1,
        limit: 1,
      };
    }

    const [data, total] = await this.empresaRepository.findAndCount({
      skip,
      take: limit,
      relations: { admin_usuario: true },
      order: { nombre: 'ASC' },
    });

    return { data, total, page, limit };
  }

  /** Empresas que aún no tienen administrador (para asignar el único ADMIN). */
  async findSinAdministrador(actor: AuthUser) {
    if (!this.accessScope.isSuperAdmin(actor)) {
      throw new ForbiddenException(
        'Solo el super administrador puede consultar empresas sin administrador',
      );
    }

    return this.empresaRepository.find({
      where: { admin_usuario: IsNull() },
      order: { nombre: 'ASC' },
    });
  }

  async findOne(id: string, actor: AuthUser) {
    const row = await this.empresaRepository.findOne({ where: { id } });
    const empresa = this.accessScope.ensureFound(
      row,
      `Empresa con ID ${id} no encontrada`,
    );
    this.accessScope.assertEmpresaReadable(actor, empresa.id);
    return empresa;
  }

  async update(id: string, dto: UpdateEmpresaDto, actor: AuthUser) {
    const empresa = await this.findOne(id, actor);
    this.accessScope.assertEmpresaWritable(actor, empresa.id);

    if (
      actor.role === RolesEnum.ADMIN &&
      actor.empresaId &&
      actor.empresaId !== id
    ) {
      throw new ForbiddenException('Solo puedes editar tu propia empresa');
    }

    const updated = this.empresaRepository.merge(empresa, dto);
    return this.empresaRepository.save(updated);
  }

  async remove(id: string, actor: AuthUser) {
    const empresa = await this.findOne(id, actor);
    if (!this.accessScope.isSuperAdmin(actor)) {
      throw new ForbiddenException('No puedes eliminar empresas');
    }
    await this.empresaRepository.remove(empresa);
    return { message: 'Empresa eliminada exitosamente' };
  }
}
