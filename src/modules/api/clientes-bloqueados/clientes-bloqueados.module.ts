import { Module } from '@nestjs/common';
import { ClientesBloqueadosDbModule } from '../../database/clientes-bloqueados.db.module';
import { ClientesBloqueadosService } from './clientes-bloqueados.service';
import { ClientesBloqueadosController } from './clientes-bloqueados.controller';

@Module({
  imports: [ClientesBloqueadosDbModule],
  controllers: [ClientesBloqueadosController],
  providers: [ClientesBloqueadosService],
  exports: [ClientesBloqueadosService],
})
export class ClientesBloqueadosModule {}
