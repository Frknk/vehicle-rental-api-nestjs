import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Empresa } from 'src/database/entities/empresa.entity';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';
import { RolesEnum } from 'src/database/enums/roles.enum';
import { EmpresasRepository } from 'src/modules/database/empresas.repository';

@Injectable()
export class EmpresaService {
  private readonly logger = new Logger(EmpresaService.name);

  constructor(
    private readonly empresaRepo: EmpresasRepository,
    private readonly accessScope: AccessScopeService,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateEmpresaDto, actor: AuthUser) {
    this.accessScope.assertCanCreateEmpresa(actor);

    const empresa = await this.empresaRepo.save(this.empresaRepo.create(dto));

    if (actor.role === RolesEnum.ADMIN && !actor.empresaId) {
      const perfil = await this.empresaRepo.findPerfilByUsuarioId(actor.id);
      if (perfil) {
        perfil.empresa = empresa;
        await this.empresaRepo.savePerfil(perfil);
      }
    }

    return empresa;
  }

  async findAll(query: PaginationQueryDto | undefined, actor?: AuthUser) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    if (!actor) {
      const { data, total } = await this.empresaRepo.findAllPaginated(
        page,
        limit,
      );
      return { data, total, page, limit };
    }

    if (actor.role === RolesEnum.ADMIN || actor.role === RolesEnum.EMPLEADO) {
      const empresaId = this.accessScope.requireEmpresaAsignada(actor);
      const empresa = await this.empresaRepo.findById(empresaId);
      this.accessScope.ensureFound(empresa, 'Empresa no encontrada');
      return {
        data: [empresa],
        total: 1,
        page: 1,
        limit: 1,
      };
    }

    const { data, total } = await this.empresaRepo.findAllPaginated(
      page,
      limit,
      { admin_usuario: true },
    );

    return { data, total, page, limit };
  }

  async findSinAdministrador(actor: AuthUser) {
    if (!this.accessScope.isSuperAdmin(actor)) {
      throw new ForbiddenException(
        'Solo el super administrador puede consultar empresas sin administrador',
      );
    }

    return this.empresaRepo.findSinAdministrador();
  }

  async findOne(id: string, actor: AuthUser) {
    const row = await this.empresaRepo.findById(id);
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

    const updated = this.empresaRepo.merge(empresa, dto);
    return this.empresaRepo.save(updated);
  }

  async remove(id: string, actor: AuthUser) {
    const empresa = await this.findOne(id, actor);

    if (!this.accessScope.isSuperAdmin(actor)) {
      throw new ForbiddenException('No puedes eliminar empresas');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.query(
        `UPDATE empresas SET admin_usuario_id = NULL WHERE id = @0`,
        [id],
      );
      this.logger.log(`Referencia admin_usuario eliminada de empresa ${id}`);

      const sucursalesResult = await queryRunner.manager.query(
        `SELECT COUNT(*) as count FROM sucursales WHERE empresa_id = @0`,
        [id],
      );
      const sucursalesCount = parseInt(sucursalesResult[0]?.count || '0', 10);

      if (sucursalesCount > 0) {
        const sucursalesIds = await queryRunner.manager.query(
          `SELECT id FROM sucursales WHERE empresa_id = @0`,
          [id],
        );

        for (const sucursal of sucursalesIds) {
          await queryRunner.manager.query(
            `DELETE FROM vehiculos WHERE sucursal_actual_id = @0`,
            [sucursal.id],
          );
          this.logger.log(`Vehículos de sucursal ${sucursal.id} eliminados`);
        }

        await queryRunner.manager.query(
          `DELETE FROM sucursales WHERE empresa_id = @0`,
          [id],
        );
        this.logger.log(`${sucursalesCount} sucursales eliminadas`);
      }

      const perfilesResult = await queryRunner.manager.query(
        `SELECT id, usuario_id FROM perfiles WHERE empresa_id = @0`,
        [id],
      );

      await queryRunner.manager.query(
        `UPDATE perfiles SET empresa_id = NULL WHERE empresa_id = @0`,
        [id],
      );
      this.logger.log(`Perfiles actualizados (empresa_id = null)`);

      for (const perfil of perfilesResult) {
        if (perfil.usuario_id) {
          const isAdminOfOtherEmpresa = await queryRunner.manager.query(
            `SELECT COUNT(*) as count FROM empresas WHERE admin_usuario_id = @0 AND id != @1`,
            [perfil.usuario_id, id],
          );

          const isAdminOther = parseInt(
            isAdminOfOtherEmpresa[0]?.count || '0',
            10,
          );

          if (!isAdminOther) {
            await queryRunner.manager.query(
              `DELETE FROM perfiles WHERE usuario_id = @0`,
              [perfil.usuario_id],
            );

            await queryRunner.manager.query(
              `DELETE FROM usuarios WHERE id = @0`,
              [perfil.usuario_id],
            );
            this.logger.log(`Usuario ${perfil.usuario_id} eliminado`);
          } else {
            this.logger.log(
              `Usuario ${perfil.usuario_id} es admin de otra empresa, no se elimina`,
            );
          }
        }
      }

      await queryRunner.manager.query(`DELETE FROM empresas WHERE id = @0`, [
        id,
      ]);
      this.logger.log(`Empresa ${id} eliminada`);

      await queryRunner.commitTransaction();

      return {
        message:
          'Empresa y todos sus registros asociados eliminados exitosamente',
        empresaId: id,
        sucursalesEliminadas: sucursalesCount,
        perfilesEliminados: perfilesResult.length,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Error al eliminar empresa ${id}:`, error);

      if (
        error.message?.includes('foreign key') ||
        error.message?.includes('REFERENCE constraint')
      ) {
        throw new BadRequestException(
          'No se puede eliminar la empresa porque tiene registros relacionados. ' +
            'Por favor, elimina los elementos asociados primero.',
        );
      }

      throw new InternalServerErrorException(
        `Error al eliminar la empresa: ${error.message}`,
      );
    } finally {
      await queryRunner.release();
    }
  }
}
