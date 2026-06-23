import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServicioAdicional } from 'src/database/entities/servicio-adicional.entity';
import { AlquilerServicio } from 'src/database/entities/alquiler-servicio.entity';
import { ServiciosAdicionalesRepository } from './servicios-adicionales.repository';

@Module({
  imports: [TypeOrmModule.forFeature([ServicioAdicional, AlquilerServicio])],
  providers: [ServiciosAdicionalesRepository],
  exports: [ServiciosAdicionalesRepository],
})
export class ServiciosAdicionalesDbModule {}
