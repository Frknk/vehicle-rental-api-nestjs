import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClienteBloqueado } from './entities/cliente-bloqueado.entity';
import { ClientesBloqueadosService } from './clientes-bloqueados.service';
import { ClientesBloqueadosController } from './clientes-bloqueados.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ClienteBloqueado])],
  controllers: [ClientesBloqueadosController],
  providers: [ClientesBloqueadosService],
  exports: [ClientesBloqueadosService],
})
export class ClientesBloqueadosModule {}
