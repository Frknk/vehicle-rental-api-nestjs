import { Module } from '@nestjs/common';
import { ServiciosAdicionalesDbModule } from 'src/modules/database/servicios-adicionales.db.module';
import { ServiciosAdicionalesService } from './servicios-adicionales.service';
import { ServiciosAdicionalesController } from './servicios-adicionales.controller';

@Module({
  imports: [ServiciosAdicionalesDbModule],
  controllers: [ServiciosAdicionalesController],
  providers: [ServiciosAdicionalesService],
  exports: [ServiciosAdicionalesService],
})
export class ServiciosAdicionalesModule {}
