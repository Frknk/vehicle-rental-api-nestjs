import { Module } from '@nestjs/common';
import { PagosDbModule } from 'src/modules/database/pagos.db.module';
import { PagosService } from './pagos.service';
import { PagosController } from './pagos.controller';

@Module({
  imports: [PagosDbModule],
  controllers: [PagosController],
  providers: [PagosService],
  exports: [PagosService],
})
export class PagosModule {}
