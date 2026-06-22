import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { EmpresaModule } from './modules/empresas/empresa.module';
import { PerfilesModule } from './modules/perfiles/perfiles.module';
import { PermisosModule } from './modules/permisos/permisos.module';
import { SucursalesModule } from './modules/sucursales/sucursales.module';
import { CategoriasVehiculosModule } from './modules/categorias-vehiculos/categorias-vehiculos.module';
import { VehiculosModule } from './modules/vehiculos/vehiculos.module';
import { DocumentosUsuarioModule } from './modules/documentos-usuario/documentos-usuario.module';
import { SoatModule } from './modules/soat/soat.module';
import { AlquileresModule } from './modules/alquileres/alquileres.module';
import { ServiciosAdicionalesModule } from './modules/servicios-adicionales/servicios-adicionales.module';
import { InspeccionesModule } from './modules/inspecciones/inspecciones.module';
import { PagosModule } from './modules/pagos/pagos.module';
import { IncidenciasModule } from './modules/incidencias/incidencias.module';
import { DanosModule } from './modules/danos/danos.module';
import { CalificacionesModule } from './modules/calificaciones/calificaciones.module';
import { ClientesBloqueadosModule } from './modules/clientes-bloqueados/clientes-bloqueados.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { PenalidadesModule } from './modules/penalidades/penalidades.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { RolesService } from './modules/roles/roles.service';
import { PermisosService } from './modules/permisos/permisos.service';
import { CategoriasVehiculosService } from './modules/categorias-vehiculos/categorias-vehiculos.service';
import { ServiciosAdicionalesService } from './modules/servicios-adicionales/servicios-adicionales.service';
import { PenalidadesService } from './modules/penalidades/penalidades.service';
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

      options: {
        encrypt: false,
        trustServerCertificate: true,
      },
    }),
    PermisosModule,
    AuthModule,
    UsersModule,
    RolesModule,
    EmpresaModule,
    PerfilesModule,
    SucursalesModule,
    CategoriasVehiculosModule,
    VehiculosModule,
    DocumentosUsuarioModule,
    SoatModule,
    AlquileresModule,
    ServiciosAdicionalesModule,
    InspeccionesModule,
    PagosModule,
    IncidenciasModule,
    DanosModule,
    CalificacionesModule,
    ClientesBloqueadosModule,
    DashboardModule,
    PenalidadesModule,
    UploadsModule,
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
    private readonly penalidadesService: PenalidadesService,
  ) {}

  async onModuleInit() {
    await this.rolesService.seedRoles();
    await this.permisosService.seedPermisos();
    await this.categoriasVehiculosService.seedDefaults();
    await this.serviciosAdicionalesService.seedDefaults();
    await this.penalidadesService.seedDefaults();
  }
}
