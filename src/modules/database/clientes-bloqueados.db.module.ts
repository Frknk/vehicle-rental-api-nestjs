import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClienteBloqueado } from 'src/database/entities/cliente-bloqueado.entity';
import { ClientesBloqueadosRepository } from './clientes-bloqueados.repository';

@Module({
  imports: [TypeOrmModule.forFeature([ClienteBloqueado])],
  providers: [ClientesBloqueadosRepository],
  exports: [ClientesBloqueadosRepository],
})
export class ClientesBloqueadosDbModule {}
