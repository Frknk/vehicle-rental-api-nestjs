import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository, DataSource } from 'typeorm';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { AccessScopeService } from 'src/modules/permisos/access-scope.service';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { User } from 'src/modules/users/entities/user.entity';

@Injectable()
export class EmpresaService {
  private readonly logger = new Logger(EmpresaService.name);

  constructor(
    @InjectRepository(Empresa)
    private readonly empresaRepository: Repository<Empresa>,

    @InjectRepository(Perfil)
    private readonly perfilesRepository: Repository<Perfil>,

    @InjectRepository(Sucursal)
    private readonly sucursalRepository: Repository<Sucursal>,

    @InjectRepository(Vehiculo)
    private readonly vehiculoRepository: Repository<Vehiculo>,

    @InjectRepository(User)
    private readonly usuarioRepository: Repository<User>,

    private readonly accessScope: AccessScopeService,
    private readonly dataSource: DataSource,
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

    if (actor.role === RolesEnum.ADMIN || actor.role === RolesEnum.EMPLEADO) {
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

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. PRIMERO: Actualizar la empresa actual para quitar la referencia al admin_usuario
      await queryRunner.manager.query(
        `UPDATE empresas SET admin_usuario_id = NULL WHERE id = @0`,
        [id],
      );
      this.logger.log(`Referencia admin_usuario eliminada de empresa ${id}`);

      // 2. Contar sucursales
      const sucursalesResult = await queryRunner.manager.query(
        `SELECT COUNT(*) as count FROM sucursales WHERE empresa_id = @0`,
        [id],
      );
      const sucursalesCount = parseInt(sucursalesResult[0]?.count || '0', 10);

      if (sucursalesCount > 0) {
        // 2a. Obtener IDs de sucursales para eliminar vehículos
        const sucursalesIds = await queryRunner.manager.query(
          `SELECT id FROM sucursales WHERE empresa_id = @0`,
          [id],
        );

        // 2b. Eliminar vehículos de cada sucursal
        for (const sucursal of sucursalesIds) {
          await queryRunner.manager.query(
            `DELETE FROM vehiculos WHERE sucursal_actual_id = @0`,
            [sucursal.id],
          );
          this.logger.log(`Vehículos de sucursal ${sucursal.id} eliminados`);
        }

        // 2c. Eliminar sucursales
        await queryRunner.manager.query(
          `DELETE FROM sucursales WHERE empresa_id = @0`,
          [id],
        );
        this.logger.log(`${sucursalesCount} sucursales eliminadas`);
      }

      // 3. Obtener perfiles asociados a la empresa
      const perfilesResult = await queryRunner.manager.query(
        `SELECT id, usuario_id FROM perfiles WHERE empresa_id = @0`,
        [id],
      );

      // 4. Primero actualizar los perfiles para quitar la referencia a la empresa (set null)
      await queryRunner.manager.query(
        `UPDATE perfiles SET empresa_id = NULL WHERE empresa_id = @0`,
        [id],
      );
      this.logger.log(`Perfiles actualizados (empresa_id = null)`);

      // 5. Eliminar usuarios asociados (que no sean admin de otra empresa)
      for (const perfil of perfilesResult) {
        if (perfil.usuario_id) {
          // Verificar si el usuario es admin de alguna otra empresa
          const isAdminOfOtherEmpresa = await queryRunner.manager.query(
            `SELECT COUNT(*) as count FROM empresas WHERE admin_usuario_id = @0 AND id != @1`,
            [perfil.usuario_id, id],
          );

          const isAdminOther = parseInt(
            isAdminOfOtherEmpresa[0]?.count || '0',
            10,
          );

          if (!isAdminOther) {
            // Primero eliminar el perfil del usuario (onDelete CASCADE no aplica aquí porque ya actualizamos)
            await queryRunner.manager.query(
              `DELETE FROM perfiles WHERE usuario_id = @0`,
              [perfil.usuario_id],
            );

            // Luego eliminar el usuario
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

      // 6. Eliminar la empresa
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
