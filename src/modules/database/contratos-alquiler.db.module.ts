import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContratoAlquiler } from 'src/database/entities/contrato-alquiler.entity';
import { ContratosAlquilerRepository } from './contratos-alquiler.repository';

@Module({
  imports: [TypeOrmModule.forFeature([ContratoAlquiler])],
  providers: [ContratosAlquilerRepository],
  exports: [ContratosAlquilerRepository],
})
export class ContratosAlquilerDbModule {}
