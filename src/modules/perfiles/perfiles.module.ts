import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Perfil } from 'src/database/entities/perfil.entity';
import { User } from 'src/database/entities/user.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { PerfilesService } from './perfiles.service';
import { PerfilesController } from './perfiles.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Perfil, User, Empresa]),
  ],
  controllers: [PerfilesController],
  providers: [PerfilesService],
  exports: [PerfilesService],
})
export class PerfilesModule {}
