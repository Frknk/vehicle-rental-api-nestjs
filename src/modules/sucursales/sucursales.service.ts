import {
  ForbiddenException,
  Injectable,
  BadRequestException,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { CreateSucursalDto } from './dto/create-sucursal.dto';
import { UpdateSucursalDto } from './dto/update-sucursal.dto';
import { SucursalesQueryDto } from './dto/sucursales-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { FleetScopeService } from 'src/modules/permisos/fleet-scope.service';
import { AccessScopeService } from 'src/modules/permisos/access-scope.service';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';

@Injectable()
export class SucursalesService {
  private readonly logger = new Logger(SucursalesService.name);

  constructor(
    @InjectRepository(Sucursal)
    private readonly sucursalRepository: Repository<Sucursal>,

    @InjectRepository(Vehiculo)
    private readonly vehiculoRepository: Repository<Vehiculo>,

    @InjectRepository(Perfil)
    private readonly perfilRepository: Repository<Perfil>,

    private readonly fleetScope: FleetScopeService,
    private readonly accessScope: AccessScopeService,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateSucursalDto, actor: AuthUser) {
    this.logger.log(`Creando sucursal con datos:`, dto);

    this.validateCoordinates(dto.latitud, dto.longitud);

    const empresaId = this.fleetScope.resolveEmpresaIdForSucursalCreate(
      actor,
      dto.empresa_id,
    );

    const sucursal = this.sucursalRepository.create({
      empresa: {
        id: empresaId,
      } as Empresa,
      nombre: dto.nombre,
      direccion: dto.direccion,
      ciudad: dto.ciudad,
      telefono: dto.telefono ?? null,
      email: dto.email ?? null,
      longitud: dto.longitud ?? null,
      latitud: dto.latitud ?? null,
      foto_sucursal: dto.foto_sucursal ?? null,
      esta_activa: dto.esta_activa ?? true,
    } as Partial<Sucursal>);

    try {
      const result = await this.sucursalRepository.save(sucursal);
      this.logger.log(`Sucursal creada exitosamente con ID: ${result.id}`);
      return result;
    } catch (error) {
      this.handleDatabaseError(error, 'crear', dto);
    }
  }

  async findAll(
    query: SucursalesQueryDto | undefined,
    actor?: AuthUser | null,
  ) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const qb = this.sucursalRepository
      .createQueryBuilder('sucursal')
      .leftJoinAndSelect('sucursal.empresa', 'empresa')
      .orderBy('sucursal.nombre', 'ASC');

    this.fleetScope.applySucursalListScope(qb, actor);

    if (query?.empresa_id) {
      if (
        actor &&
        !this.accessScope.isSuperAdmin(actor) &&
        actor.role !== 'CLIENTE'
      ) {
        const empresaId = this.accessScope.requireEmpresaAsignada(actor);
        if (query.empresa_id !== empresaId) {
          throw new ForbiddenException('No puedes filtrar por otra empresa');
        }
      }
      qb.andWhere('sucursal.empresa_id = :filterEmpresaId', {
        filterEmpresaId: query.empresa_id,
      });
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: string, actor?: AuthUser | null) {
    const sucursal = await this.fleetScope.findSucursalOrFail(id);
    this.fleetScope.assertSucursalReadable(actor, sucursal);
    return sucursal;
  }

  async update(id: string, dto: UpdateSucursalDto, actor: AuthUser) {
    this.logger.log(`Intentando actualizar sucursal ${id} con datos:`, dto);

    this.validateCoordinates(dto.latitud, dto.longitud);

    const sucursal = await this.fleetScope.findSucursalOrFail(id);
    this.fleetScope.assertSucursalWritable(actor, sucursal);

    const cleanDto = this.cleanUpdateDto(dto);
    const updated = this.sucursalRepository.merge(sucursal, cleanDto);

    try {
      const result = await this.sucursalRepository.save(updated);
      this.logger.log(`Sucursal ${id} actualizada exitosamente`);
      return result;
    } catch (error) {
      this.logger.error(`Error al actualizar sucursal ${id}:`, error);
      this.handleDatabaseError(error, 'actualizar', dto, id);
    }
  }

  async remove(id: string, actor: AuthUser) {
    const sucursal = await this.fleetScope.findSucursalOrFail(id);
    this.fleetScope.assertSucursalWritable(actor, sucursal);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Contar vehículos usando QueryBuilder nativo de SQL
      const vehiculosResult = await queryRunner.manager.query(
        `SELECT COUNT(*) as count FROM vehiculos WHERE sucursal_actual_id = @0`,
        [id],
      );
      const vehiculosCount = parseInt(vehiculosResult[0]?.count || '0', 10);

      if (vehiculosCount > 0) {
        // Eliminar todos los vehículos usando SQL nativo
        await queryRunner.manager.query(
          `DELETE FROM vehiculos WHERE sucursal_actual_id = @0`,
          [id],
        );
        this.logger.log(
          `${vehiculosCount} vehículos eliminados de la sucursal ${id}`,
        );
      }

      // 2. Actualizar perfiles usando SQL nativo
      await queryRunner.manager.query(
        `UPDATE perfiles SET sucursal_id = NULL WHERE sucursal_id = @0`,
        [id],
      );
      this.logger.log(
        `Perfiles actualizados (sucursal_id = null) para sucursal ${id}`,
      );

      // 3. Eliminar la sucursal
      await queryRunner.manager.query(`DELETE FROM sucursales WHERE id = @0`, [
        id,
      ]);
      this.logger.log(`Sucursal ${id} eliminada`);

      await queryRunner.commitTransaction();

      return {
        message: 'Sucursal eliminada exitosamente',
        sucursalId: id,
        vehiculosEliminados: vehiculosCount,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Error al eliminar sucursal ${id}:`, error);

      if (
        error.message?.includes('foreign key') ||
        error.message?.includes('REFERENCE constraint')
      ) {
        throw new BadRequestException(
          `No se puede eliminar la sucursal porque tiene registros relacionados. ` +
            'Por favor, elimina o reubica los elementos asociados primero.',
        );
      }

      throw new InternalServerErrorException(
        `Error al eliminar la sucursal: ${error.message}`,
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Valida que las coordenadas estén dentro de rangos válidos
   */
  private validateCoordinates(
    latitud?: number | null,
    longitud?: number | null,
  ) {
    if (latitud !== undefined && latitud !== null) {
      const numLatitud = Number(latitud);
      if (isNaN(numLatitud)) {
        throw new BadRequestException(
          `Latitud inválida: debe ser un número válido. Ejemplo: -12.0433`,
        );
      }
      if (numLatitud < -90 || numLatitud > 90) {
        throw new BadRequestException(
          `Latitud inválida: ${numLatitud}. Debe estar entre -90 y 90 grados. ` +
            `Ejemplo válido: -12.0433 (para Lima)`,
        );
      }
    }

    if (longitud !== undefined && longitud !== null) {
      const numLongitud = Number(longitud);
      if (isNaN(numLongitud)) {
        throw new BadRequestException(
          `Longitud inválida: debe ser un número válido. Ejemplo: -77.0282`,
        );
      }
      if (numLongitud < -180 || numLongitud > 180) {
        throw new BadRequestException(
          `Longitud inválida: ${numLongitud}. Debe estar entre -180 y 180 grados. ` +
            `Ejemplo válido: -77.0282 (para Lima)`,
        );
      }
    }
  }

  /**
   * Limpia el DTO eliminando valores undefined y convirtiendo correctamente los números
   */
  private cleanUpdateDto(dto: UpdateSucursalDto): Partial<Sucursal> {
    const cleaned: any = {};

    if (dto.nombre !== undefined) cleaned.nombre = dto.nombre;
    if (dto.direccion !== undefined) cleaned.direccion = dto.direccion;
    if (dto.ciudad !== undefined) cleaned.ciudad = dto.ciudad;
    if (dto.telefono !== undefined) cleaned.telefono = dto.telefono;
    if (dto.email !== undefined) cleaned.email = dto.email;
    if (dto.foto_sucursal !== undefined)
      cleaned.foto_sucursal = dto.foto_sucursal;
    if (dto.esta_activa !== undefined) cleaned.esta_activa = dto.esta_activa;

    if (dto.latitud !== undefined) {
      cleaned.latitud = dto.latitud === null ? null : Number(dto.latitud);
    }
    if (dto.longitud !== undefined) {
      cleaned.longitud = dto.longitud === null ? null : Number(dto.longitud);
    }

    return cleaned;
  }

  /**
   * Manejo centralizado de errores de base de datos
   */
  private handleDatabaseError(
    error: any,
    operation: string,
    data?: any,
    id?: string,
  ): never {
    this.logger.error(`Error en operación ${operation}:`, {
      message: error.message,
      code: error.code,
      stack: error.stack,
      data: data,
      id: id,
    });

    if (
      error.message?.includes('Input parameter') ||
      error.message?.includes('could not be validated')
    ) {
      throw new BadRequestException(
        `Error de validación en la base de datos al ${operation} la sucursal. ` +
          `Verifica que los valores sean correctos:\n` +
          `- Latitud: número entre -90 y 90 (ej: -12.0433)\n` +
          `- Longitud: número entre -180 y 180 (ej: -77.0282)\n` +
          `- Teléfono: texto (máx 20 caracteres)\n` +
          `- Email: formato válido`,
      );
    }

    if (
      error.code === 'ER_TRUNCATED_WRONG_VALUE' ||
      error.message?.includes('truncated') ||
      error.message?.includes('string or binary data would be truncated')
    ) {
      throw new BadRequestException(
        `Uno de los campos excede la longitud máxima permitida. ` +
          `Verifica: nombre (100), dirección (250), ciudad (100), ` +
          `teléfono (20), email (120)`,
      );
    }

    if (
      error.code === 'ER_INVALID_TYPE' ||
      error.message?.includes('invalid input syntax') ||
      error.message?.includes('data type')
    ) {
      throw new BadRequestException(
        `Tipo de dato incorrecto. Asegúrate de que:\n` +
          `- latitud y longitud sean números (ej: -12.0433)\n` +
          `- teléfono sea texto\n` +
          `- email tenga formato válido\n` +
          `- esta_activa sea true o false`,
      );
    }

    if (
      error.code === 'ER_DUP_ENTRY' ||
      error.code === '23505' ||
      error.message?.includes('UNIQUE KEY constraint') ||
      error.message?.includes('Cannot insert duplicate key')
    ) {
      throw new BadRequestException(
        'Ya existe un registro con esos datos únicos',
      );
    }

    if (
      error.code === 'ER_NO_REFERENCED_ROW' ||
      error.code === '23503' ||
      error.message?.includes('REFERENCE constraint') ||
      error.message?.includes('foreign key constraint')
    ) {
      throw new BadRequestException(
        'La empresa referenciada no existe o el registro está en uso',
      );
    }

    if (error.code === 'ECONNREFUSED') {
      throw new InternalServerErrorException(
        'Error de conexión con la base de datos',
      );
    }

    throw new InternalServerErrorException(
      `Error al ${operation} la sucursal: ${error.message}`,
    );
  }
}
