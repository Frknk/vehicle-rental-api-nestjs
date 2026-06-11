import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServicioAdicional } from './entities/servicio-adicional.entity';
import { ServiciosAdicionalesService } from './servicios-adicionales.service';
import { ServiciosAdicionalesController } from './servicios-adicionales.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ServicioAdicional])],
  controllers: [ServiciosAdicionalesController],
  providers: [ServiciosAdicionalesService],
  exports: [ServiciosAdicionalesService],
})
export class ServiciosAdicionalesModule {}
