import { Module } from '@nestjs/common';
import { LiquidacionesDbModule } from 'src/modules/database/liquidaciones.db.module';
import { LiquidacionesService } from './liquidaciones.service';
import { LiquidacionesController } from './liquidaciones.controller';

@Module({
  imports: [LiquidacionesDbModule],
  controllers: [LiquidacionesController],
  providers: [LiquidacionesService],
  exports: [LiquidacionesService],
})
export class LiquidacionesModule {}
