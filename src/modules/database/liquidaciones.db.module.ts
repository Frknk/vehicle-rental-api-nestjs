import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LiquidacionFinal } from 'src/database/entities/liquidacion-final.entity';
import { LiquidacionesRepository } from './liquidaciones.repository';

@Module({
  imports: [TypeOrmModule.forFeature([LiquidacionFinal])],
  providers: [LiquidacionesRepository],
  exports: [LiquidacionesRepository],
})
export class LiquidacionesDbModule {}
