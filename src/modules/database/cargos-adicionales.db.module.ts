import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CargoAdicional } from 'src/database/entities/cargo-adicional.entity';
import { CargosAdicionalesRepository } from './cargos-adicionales.repository';

@Module({
  imports: [TypeOrmModule.forFeature([CargoAdicional])],
  providers: [CargosAdicionalesRepository],
  exports: [CargosAdicionalesRepository],
})
export class CargosAdicionalesDbModule {}
