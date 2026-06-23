import { Module } from '@nestjs/common';
import { EntregasDbModule } from '../../database/entregas.db.module';
import { EntregasService } from './entregas.service';
import { EntregasController } from './entregas.controller';

@Module({
  imports: [EntregasDbModule],
  controllers: [EntregasController],
  providers: [EntregasService],
  exports: [EntregasService],
})
export class EntregasModule {}
