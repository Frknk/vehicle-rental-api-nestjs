import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reserva } from 'src/database/entities/reserva.entity';
import { ReservaServicio } from 'src/database/entities/reserva-servicio.entity';
import { ReservaConductor } from 'src/database/entities/reserva-conductor.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { User } from 'src/database/entities/user.entity';
import { ServicioAdicional } from 'src/database/entities/servicio-adicional.entity';
import { ClienteBloqueado } from 'src/database/entities/cliente-bloqueado.entity';
import { DocumentoUsuario } from 'src/database/entities/documento-usuario.entity';
import { Pago } from 'src/database/entities/pago.entity';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { ReservasRepository } from './reservas.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Reserva,
      ReservaServicio,
      ReservaConductor,
      Vehiculo,
      User,
      ServicioAdicional,
      ClienteBloqueado,
      DocumentoUsuario,
      Pago,
      Alquiler,
      Sucursal,
    ]),
  ],
  providers: [ReservasRepository],
  exports: [ReservasRepository],
})
export class ReservasDbModule {}
