import { Module } from '@nestjs/common';
import { ReservasDbModule } from 'src/modules/database/reservas.db.module';
import { ReservasService } from './reservas.service';
import { ReservasController } from './reservas.controller';

@Module({
  imports: [ReservasDbModule],
  controllers: [ReservasController],
  providers: [ReservasService],
  exports: [ReservasService],
})
export class ReservasModule {}
