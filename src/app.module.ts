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
import { DocumentosIdentidadModule } from './modules/documentos-identidad/documentos-identidad.module';
import { SoatModule } from './modules/soat/soat.module';
import { RolesService } from './modules/roles/roles.service';
import { PermisosService } from './modules/permisos/permisos.service';
import { CategoriasVehiculosService } from './modules/categorias-vehiculos/categorias-vehiculos.service';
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
    DocumentosIdentidadModule,
    SoatModule,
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
  ) {}

  async onModuleInit() {
    await this.rolesService.seedRoles();
    await this.permisosService.seedPermisos();
    await this.categoriasVehiculosService.seedDefaults();
  }
}
