import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';

// Database modules (data access layer)
import { AlquileresDbModule } from './modules/database/alquileres.db.module';
import { EmpresasDbModule } from './modules/database/empresas.db.module';
import { VehiculosDbModule } from './modules/database/vehiculos.db.module';
import { ReservasDbModule } from './modules/database/reservas.db.module';
import { SucursalesDbModule } from './modules/database/sucursales.db.module';
import { CategoriasVehiculosDbModule } from './modules/database/categorias-vehiculos.db.module';
import { PagosDbModule } from './modules/database/pagos.db.module';
import { CargosAdicionalesDbModule } from './modules/database/cargos-adicionales.db.module';
import { LiquidacionesDbModule } from './modules/database/liquidaciones.db.module';
import { ContratosAlquilerDbModule } from './modules/database/contratos-alquiler.db.module';
import { ServiciosAdicionalesDbModule } from './modules/database/servicios-adicionales.db.module';
import { EntregasDbModule } from './modules/database/entregas.db.module';
import { DevolucionesDbModule } from './modules/database/devoluciones.db.module';
import { IncidenciasDbModule } from './modules/database/incidencias.db.module';
import { IncidenciaFotosDbModule } from './modules/database/incidencia-fotos.db.module';
import { CalificacionesDbModule } from './modules/database/calificaciones.db.module';
import { ClientesBloqueadosDbModule } from './modules/database/clientes-bloqueados.db.module';
import { DocumentosUsuarioDbModule } from './modules/database/documentos-usuario.db.module';
import { VehiculoEstadoOperativoDbModule } from './modules/database/vehiculo-estado-operativo.db.module';
import { VehiculoFotosCatalogoDbModule } from './modules/database/vehiculo-fotos-catalogo.db.module';
import { TareasOperativasDbModule } from './modules/database/tareas-operativas.db.module';
import { HistorialEstadoVehiculosDbModule } from './modules/database/historial-estado-vehiculos.db.module';
import { HistorialEstadoReservasDbModule } from './modules/database/historial-estado-reservas.db.module';
import { HistorialEstadoAlquileresDbModule } from './modules/database/historial-estado-alquileres.db.module';
import { UsersDbModule } from './modules/database/users.db.module';
import { RolesDbModule } from './modules/database/roles.db.module';
import { PerfilesDbModule } from './modules/database/perfiles.db.module';
import { PermisosDbModule } from './modules/database/permisos.db.module';

// API modules (external/application layer)
import { AuthModule } from './modules/api/auth/auth.module';
import { UsersModule } from './modules/api/users/users.module';
import { RolesModule } from './modules/api/roles/roles.module';
import { EmpresaModule } from './modules/api/empresas/empresas.module';
import { PerfilesModule } from './modules/api/perfiles/perfiles.module';
import { PermisosModule } from './modules/api/permisos/permisos.module';
import { SucursalesModule } from './modules/api/sucursales/sucursales.module';
import { CategoriasVehiculosModule } from './modules/api/categorias-vehiculos/categorias-vehiculos.module';
import { VehiculosModule } from './modules/api/vehiculos/vehiculos.module';
import { DocumentosUsuarioModule } from './modules/api/documentos-usuario/documentos-usuario.module';
import { AlquileresModule } from './modules/api/alquileres/alquileres.module';
import { ServiciosAdicionalesModule } from './modules/api/servicios-adicionales/servicios-adicionales.module';
import { PagosModule } from './modules/api/pagos/pagos.module';
import { IncidenciasModule } from './modules/api/incidencias/incidencias.module';
import { CalificacionesModule } from './modules/api/calificaciones/calificaciones.module';
import { ClientesBloqueadosModule } from './modules/api/clientes-bloqueados/clientes-bloqueados.module';
import { DashboardModule } from './modules/api/dashboard/dashboard.module';
import { UploadsModule } from './modules/api/uploads/uploads.module';
import { ReservasModule } from './modules/api/reservas/reservas.module';
import { EntregasModule } from './modules/api/entregas/entregas.module';
import { DevolucionesModule } from './modules/api/devoluciones/devoluciones.module';
import { ContratosAlquilerModule } from './modules/api/contratos-alquiler/contratos-alquiler.module';
import { CargosAdicionalesModule } from './modules/api/cargos-adicionales/cargos-adicionales.module';
import { LiquidacionesModule } from './modules/api/liquidaciones/liquidaciones.module';
import { VehiculoEstadoOperativoModule } from './modules/api/vehiculo-estado-operativo/vehiculo-estado-operativo.module';
import { VehiculosFotosCatalogoModule } from './modules/api/vehiculo-fotos-catalogo/vehiculo-fotos-catalogo.module';
import { TareasOperativasModule } from './modules/api/tareas-operativas/tareas-operativas.module';
import { HistorialEstadoVehiculosModule } from './modules/api/historial-estado-vehiculos/historial-estado-vehiculos.module';
import { HistorialEstadoReservasModule } from './modules/api/historial-estado-reservas/historial-estado-reservas.module';
import { HistorialEstadoAlquileresModule } from './modules/api/historial-estado-alquileres/historial-estado-alquileres.module';
import { IncidenciaFotosModule } from './modules/api/incidencia-fotos/incidencia-fotos.module';
import { ModulosModule } from './modules/api/modulos/modulos.module';

// Seed services
import { RolesService } from './modules/api/roles/roles.service';
import { PermisosService } from './modules/api/permisos/permisos.service';
import { CategoriasVehiculosService } from './modules/api/categorias-vehiculos/categorias-vehiculos.service';
import { ServiciosAdicionalesService } from './modules/api/servicios-adicionales/servicios-adicionales.service';

// Global guards
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot({
      type: 'mssql',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV !== 'production',
      retryAttempts: 5,
      retryDelay: 3000,
      connectionTimeout: 10000,
      requestTimeout: 30000,
      pool: {
        max: 10,
        min: 2,
        acquireTimeoutMillis: 15000,
      },
      options: {
        encrypt: false,
        trustServerCertificate: true,
      },
    }),

    // --- Database modules ---
    AlquileresDbModule,
    EmpresasDbModule,
    VehiculosDbModule,
    ReservasDbModule,
    SucursalesDbModule,
    CategoriasVehiculosDbModule,
    PagosDbModule,
    CargosAdicionalesDbModule,
    LiquidacionesDbModule,
    ContratosAlquilerDbModule,
    ServiciosAdicionalesDbModule,
    EntregasDbModule,
    DevolucionesDbModule,
    IncidenciasDbModule,
    IncidenciaFotosDbModule,
    CalificacionesDbModule,
    ClientesBloqueadosDbModule,
    DocumentosUsuarioDbModule,
    VehiculoEstadoOperativoDbModule,
    VehiculoFotosCatalogoDbModule,
    TareasOperativasDbModule,
    HistorialEstadoVehiculosDbModule,
    HistorialEstadoReservasDbModule,
    HistorialEstadoAlquileresDbModule,
    UsersDbModule,
    RolesDbModule,
    PerfilesDbModule,
    PermisosDbModule,

    // --- API modules ---
    AuthModule,
    UsersModule,
    RolesModule,
    EmpresaModule,
    PerfilesModule,
    PermisosModule,
    SucursalesModule,
    CategoriasVehiculosModule,
    VehiculosModule,
    DocumentosUsuarioModule,
    AlquileresModule,
    ServiciosAdicionalesModule,
    PagosModule,
    IncidenciasModule,
    CalificacionesModule,
    ClientesBloqueadosModule,
    DashboardModule,
    UploadsModule,
    ReservasModule,
    EntregasModule,
    DevolucionesModule,
    ContratosAlquilerModule,
    CargosAdicionalesModule,
    LiquidacionesModule,
    VehiculoEstadoOperativoModule,
    VehiculosFotosCatalogoModule,
    TareasOperativasModule,
    HistorialEstadoVehiculosModule,
    HistorialEstadoReservasModule,
    HistorialEstadoAlquileresModule,
    IncidenciaFotosModule,
    ModulosModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule implements OnModuleInit {
  constructor(
    private readonly rolesService: RolesService,
    private readonly permisosService: PermisosService,
    private readonly categoriasVehiculosService: CategoriasVehiculosService,
    private readonly serviciosAdicionalesService: ServiciosAdicionalesService,
  ) {}

  async onModuleInit() {
    await this.rolesService.seedRoles();
    await this.permisosService.seedPermisos();
    await this.categoriasVehiculosService.seedDefaults();
    await this.serviciosAdicionalesService.seedDefaults();
  }
}
