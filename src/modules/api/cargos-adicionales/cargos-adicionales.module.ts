import { Module } from '@nestjs/common';
import { CargosAdicionalesDbModule } from 'src/modules/database/cargos-adicionales.db.module';
import { CargosAdicionalesService } from './cargos-adicionales.service';
import { CargosAdicionalesController } from './cargos-adicionales.controller';

@Module({
  imports: [CargosAdicionalesDbModule],
  controllers: [CargosAdicionalesController],
  providers: [CargosAdicionalesService],
  exports: [CargosAdicionalesService],
})
export class CargosAdicionalesModule {}
