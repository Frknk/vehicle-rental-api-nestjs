import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, type JwtModuleOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { UsersModule } from 'src/modules/api/users/users.module';
import { RolesModule } from 'src/modules/api/roles/roles.module';
import { FleetScopeDbModule } from 'src/modules/database/fleet-scope.db.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        ({
          secret: config.get<string>('JWT_SECRET') ?? 'fallback_dev_secret',
          signOptions: {
            expiresIn: config.get<string>('JWT_EXPIRES') ?? '1d',
          },
        }) as JwtModuleOptions,
    }),
    UsersModule,
    RolesModule,
    FleetScopeDbModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [JwtModule, PassportModule],
})
export class AuthModule {}
