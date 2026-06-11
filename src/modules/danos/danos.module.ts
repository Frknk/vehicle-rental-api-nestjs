import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DanoAlquiler } from './entities/dano-alquiler.entity';
import { DanosService } from './danos.service';
import { DanosController } from './danos.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DanoAlquiler])],
  controllers: [DanosController],
  providers: [DanosService],
  exports: [DanosService],
})
export class DanosModule {}
