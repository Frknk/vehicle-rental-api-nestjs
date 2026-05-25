import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from '../../modules/users/users.module';
import { RolesModule } from '../../modules/roles/roles.module';

@Module({
  imports: [
    JwtModule.register({
      secret: 'SUPER_SECRET',
      signOptions: {
        expiresIn: '1d',
      },
    }),
    UsersModule,
    RolesModule,
  ],
  controllers: [
    AuthController,
  ],
  providers: [
    AuthService,
  ],
})
export class AuthModule {}