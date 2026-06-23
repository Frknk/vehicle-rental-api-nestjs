import { Module } from '@nestjs/common';
import { ContratosAlquilerDbModule } from 'src/modules/database/contratos-alquiler.db.module';
import { ContratosAlquilerService } from './contratos-alquiler.service';
import { ContratosAlquilerController } from './contratos-alquiler.controller';

@Module({
  imports: [ContratosAlquilerDbModule],
  controllers: [ContratosAlquilerController],
  providers: [ContratosAlquilerService],
  exports: [ContratosAlquilerService],
})
export class ContratosAlquilerModule {}
