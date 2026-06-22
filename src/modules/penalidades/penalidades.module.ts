import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PenalidadAlquiler } from './entities/penalidad-alquiler.entity';
import { ConfiguracionPenalidad } from './entities/configuracion-penalidad.entity';
import { PenalidadesService } from './penalidades.service';
import { PenalidadesController } from './penalidades.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([PenalidadAlquiler, ConfiguracionPenalidad]),
  ],
  controllers: [PenalidadesController],
  providers: [PenalidadesService],
  exports: [PenalidadesService],
})
export class PenalidadesModule {}
