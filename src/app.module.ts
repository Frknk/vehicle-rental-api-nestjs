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
import { RolesService } from './modules/roles/roles.service';
import { PermisosService } from './modules/permisos/permisos.service';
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
      synchronize: true,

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
  ) {}

  async onModuleInit() {
    await this.rolesService.seedRoles();
    await this.permisosService.seedPermisos();
  }
}
