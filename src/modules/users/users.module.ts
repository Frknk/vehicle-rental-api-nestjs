import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { Role } from 'src/database/entities/role.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PerfilesModule } from '../perfiles/perfiles.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role]),
    PerfilesModule,
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}