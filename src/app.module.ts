import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { EmpresaModule } from './modules/empresas/empresa.module';
import { PerfilesModule } from './modules/perfiles/perfiles.module';
import { RolesService } from './modules/roles/roles.service';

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
    AuthModule,
    UsersModule,
    RolesModule,
    EmpresaModule,
    PerfilesModule,
  ],
})
export class AppModule implements OnModuleInit {
  constructor(
    private readonly rolesService: RolesService,
  ){}

  async onModuleInit() {
    await this.rolesService.seedRoles();
  }
}