import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Entrega } from 'src/database/entities/entrega.entity';
import { EntregaFoto } from 'src/database/entities/entrega-foto.entity';
import { EntregasRepository } from './entregas.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Entrega, EntregaFoto])],
  providers: [EntregasRepository],
  exports: [EntregasRepository],
})
export class EntregasDbModule {}
