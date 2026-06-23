import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TareaOperativaVehiculo } from 'src/database/entities/tarea-operativa-vehiculo.entity';
import { TareasOperativasRepository } from './tareas-operativas.repository';

@Module({
  imports: [TypeOrmModule.forFeature([TareaOperativaVehiculo])],
  providers: [TareasOperativasRepository],
  exports: [TareasOperativasRepository],
})
export class TareasOperativasDbModule {}
