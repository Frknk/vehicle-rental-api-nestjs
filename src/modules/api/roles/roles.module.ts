import { Module } from '@nestjs/common';
import { RolesDbModule } from 'src/modules/database/roles.db.module';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';

@Module({
  imports: [RolesDbModule],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}
