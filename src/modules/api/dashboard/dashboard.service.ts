import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { User } from 'src/database/entities/user.entity';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { RolesEnum } from 'src/database/enums/roles.enum';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Alquiler)
    private readonly alquilerRepo: Repository<Alquiler>,
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepo: Repository<Vehiculo>,
    @InjectRepository(Empresa)
    private readonly empresaRepo: Repository<Empresa>,
    @InjectRepository(Sucursal)
    private readonly sucursalRepo: Repository<Sucursal>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async getStats(user: AuthUser) {
    const isSuperAdmin = user.role === RolesEnum.SUPER_ADMIN;

    const [
      totalEmpresas,
      totalSucursales,
      totalVehiculos,
      totalAlquileres,
      totalUsuarios,
      totalClientes,
    ] = await Promise.all([
      isSuperAdmin ? this.empresaRepo.count() : this.empresaRepo.count(),
      isSuperAdmin
        ? this.sucursalRepo.count()
        : this.sucursalRepo
            .createQueryBuilder('s')
            .where('s.empresa_id = :empresaId', { empresaId: user.empresaId })
            .getCount(),
      this.countVehiculos(user),
      this.countAlquileres(user),
      isSuperAdmin
        ? this.userRepo.count()
        : this.userRepo
            .createQueryBuilder('u')
            .innerJoin('u.perfil', 'p')
            .where('p.empresa_id = :empresaId', { empresaId: user.empresaId })
            .getCount(),
      this.countClientes(user),
    ]);

    const [
      alquileresPorEstado,
      vehiculosPorEstado,
      vehiculosPorCategoria,
      alquileresPorCategoria,
      ingresosDelMes,
      alquileresRecientes,
    ] = await Promise.all([
      this.alquileresPorEstado(user),
      this.vehiculosPorEstado(user),
      this.vehiculosPorCategoria(user),
      this.alquileresPorCategoria(user),
      this.ingresosDelMes(user),
      this.alquileresRecientes(user),
    ]);

    return {
      counts: {
        empresas: totalEmpresas,
        sucursales: totalSucursales,
        vehiculos: totalVehiculos,
        alquileres: totalAlquileres,
        usuarios: totalUsuarios,
        clientes: totalClientes,
      },
      alquileresPorEstado,
      vehiculosPorEstado,
      vehiculosPorCategoria,
      alquileresPorCategoria,
      ingresosDelMes,
      alquileresRecientes,
    };
  }

  private async countVehiculos(user: AuthUser): Promise<number> {
    const qb = this.vehiculoRepo.createQueryBuilder('v');
    this.applyVehiculoScope(qb, user);
    return qb.getCount();
  }

  private async countAlquileres(user: AuthUser): Promise<number> {
    const qb = this.alquilerRepo.createQueryBuilder('a');
    this.applyAlquilerScope(qb, user);
    return qb.getCount();
  }

  private async countClientes(user: AuthUser): Promise<number> {
    const qb = this.userRepo
      .createQueryBuilder('u')
      .innerJoin('u.role', 'r')
      .where('r.nombre = :role', { role: RolesEnum.CLIENTE });

    if (user.role === RolesEnum.EMPLEADO && user.sucursalIds?.length) {
      qb.innerJoin('u.perfil', 'p_cliente').andWhere(
        'p_cliente.sucursal_id IN (:...sucursalIds)',
        {
          sucursalIds: user.sucursalIds,
        },
      );
    } else if (user.role !== RolesEnum.SUPER_ADMIN && user.empresaId) {
      qb.innerJoin('u.perfil', 'p_cliente').andWhere(
        'p_cliente.empresa_id = :empresaId',
        { empresaId: user.empresaId },
      );
    }

    return qb.getCount();
  }

  private async alquileresPorEstado(user: AuthUser) {
    const qb = this.alquilerRepo
      .createQueryBuilder('a')
      .select('a.estado', 'estado')
      .addSelect('COUNT(*)', 'count')
      .groupBy('a.estado');
    this.applyAlquilerScope(qb, user);
    const rows = await qb.getRawMany();
    return rows.map((r: { estado: string; count: string }) => ({
      estado: r.estado,
      count: Number(r.count),
    }));
  }

  private async vehiculosPorEstado(user: AuthUser) {
    const qb = this.vehiculoRepo
      .createQueryBuilder('v')
      .select('v.estado', 'estado')
      .addSelect('COUNT(*)', 'count')
      .groupBy('v.estado');
    this.applyVehiculoScope(qb, user);
    const rows = await qb.getRawMany();
    return rows.map((r: { estado: string; count: string }) => ({
      estado: r.estado,
      count: Number(r.count),
    }));
  }

  private async vehiculosPorCategoria(user: AuthUser) {
    const qb = this.vehiculoRepo
      .createQueryBuilder('v')
      .innerJoin('v.categoria', 'cat')
      .select('cat.nombre', 'categoria')
      .addSelect('COUNT(*)', 'count')
      .groupBy('cat.nombre')
      .orderBy('cat.nombre');
    this.applyVehiculoScope(qb, user);
    const rows = await qb.getRawMany();
    return rows.map((r: { categoria: string; count: string }) => ({
      categoria: r.categoria,
      count: Number(r.count),
    }));
  }

  private async alquileresPorCategoria(user: AuthUser) {
    const qb = this.alquilerRepo
      .createQueryBuilder('a')
      .innerJoin('a.reserva', 'r_cat')
      .innerJoin('r_cat.vehiculo', 'v_cat')
      .innerJoin('v_cat.categoria', 'cat')
      .select('cat.nombre', 'categoria')
      .addSelect('COUNT(*)', 'count')
      .groupBy('cat.nombre')
      .orderBy('cat.nombre');
    this.applyAlquilerScope(qb, user);
    const rows = await qb.getRawMany();
    return rows.map((r: { categoria: string; count: string }) => ({
      categoria: r.categoria,
      count: Number(r.count),
    }));
  }

  private async ingresosDelMes(user: AuthUser): Promise<number> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const qb = this.alquilerRepo
      .createQueryBuilder('a')
      .innerJoin('a.reserva', 'r_ing')
      .select('COALESCE(SUM(r_ing.monto_total_estimado), 0)', 'total')
      .where('a.fecha_creacion >= :start', { start: startOfMonth })
      .andWhere('a.estado NOT IN (:...excluidos)', {
        excluidos: ['CANCELADO', 'INCUMPLIDO'],
      });
    this.applyAlquilerScope(qb, user);

    const result = await qb.getRawOne();
    return Number(result?.total ?? 0);
  }

  private async alquileresRecientes(user: AuthUser) {
    const qb = this.alquilerRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.reserva', 'reserva')
      .leftJoinAndSelect('reserva.cliente', 'cliente')
      .leftJoinAndSelect('cliente.perfil', 'clientePerfil')
      .leftJoinAndSelect('reserva.vehiculo', 'vehiculo')
      .leftJoinAndSelect('vehiculo.categoria', 'categoria')
      .leftJoinAndSelect('reserva.sucursal_recojo', 'sucursalRecojo')
      .leftJoinAndSelect('reserva.sucursal_devolucion', 'sucursalDevolucion')
      .orderBy('a.fecha_creacion', 'DESC')
      .take(5);
    this.applyAlquilerScope(qb, user);
    return qb.getMany();
  }

  private applyAlquilerScope(qb: any, user: AuthUser) {
    if (user.role === RolesEnum.SUPER_ADMIN) return;
    if (user.role === RolesEnum.EMPLEADO && user.sucursalIds?.length) {
      qb.innerJoin('a.reserva', 'r_scope').andWhere(
        '(r_scope.sucursal_recojo_id IN (:...sucursalIds) OR r_scope.sucursal_devolucion_id IN (:...sucursalIds))',
        { sucursalIds: user.sucursalIds },
      );
      return;
    }
    if (user.empresaId) {
      qb.innerJoin('a.reserva', 'r_scope2')
        .innerJoin('r_scope2.sucursal_recojo', 'sr_scope')
        .andWhere('sr_scope.empresa_id = :empresaId', {
          empresaId: user.empresaId,
        });
    }
  }

  private applyVehiculoScope(qb: any, user: AuthUser) {
    if (user.role === RolesEnum.SUPER_ADMIN) return;
    if (user.role === RolesEnum.EMPLEADO && user.sucursalIds?.length) {
      qb.andWhere('v.sucursal_actual_id IN (:...sucursalIds)', {
        sucursalIds: user.sucursalIds,
      });
      return;
    }
    if (user.empresaId) {
      qb.andWhere('v.empresa_id = :empresaId', { empresaId: user.empresaId });
    }
  }
}
