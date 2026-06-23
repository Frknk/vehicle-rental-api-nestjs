import { Module } from '@nestjs/common';
import { VehiculoFotosCatalogoDbModule } from '../../database/vehiculo-fotos-catalogo.db.module';
import { VehiculosFotosCatalogoService } from './vehiculo-fotos-catalogo.service';
import { VehiculosFotosCatalogoController } from './vehiculo-fotos-catalogo.controller';

@Module({
  imports: [VehiculoFotosCatalogoDbModule],
  controllers: [VehiculosFotosCatalogoController],
  providers: [VehiculosFotosCatalogoService],
  exports: [VehiculosFotosCatalogoService],
})
export class VehiculosFotosCatalogoModule {}
