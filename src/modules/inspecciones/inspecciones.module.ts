import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inspeccion } from './entities/inspeccion.entity';
import { InspeccionAccesorio } from './entities/inspeccion-accesorio.entity';
import { InspeccionFoto } from './entities/inspeccion-foto.entity';
import { InspeccionesService } from './inspecciones.service';
import { InspeccionesController } from './inspecciones.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Inspeccion, InspeccionAccesorio, InspeccionFoto]),
  ],
  controllers: [InspeccionesController],
  providers: [InspeccionesService],
  exports: [InspeccionesService],
})
export class InspeccionesModule {}
