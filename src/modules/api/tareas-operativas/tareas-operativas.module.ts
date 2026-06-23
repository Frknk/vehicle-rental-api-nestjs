import { Module } from '@nestjs/common';
import { TareasOperativasDbModule } from '../../database/tareas-operativas.db.module';
import { TareasOperativasService } from './tareas-operativas.service';
import { TareasOperativasController } from './tareas-operativas.controller';

@Module({
  imports: [TareasOperativasDbModule],
  controllers: [TareasOperativasController],
  providers: [TareasOperativasService],
  exports: [TareasOperativasService],
})
export class TareasOperativasModule {}
