import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alquiler } from './entities/alquiler.entity';
import { AlquilerServicio } from 'src/modules/servicios-adicionales/entities/alquiler-servicio.entity';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { ServicioAdicional } from 'src/modules/servicios-adicionales/entities/servicio-adicional.entity';
import { Inspeccion } from 'src/modules/inspecciones/entities/inspeccion.entity';
import { Pago } from 'src/modules/pagos/entities/pago.entity';
import { ClienteBloqueado } from 'src/modules/clientes-bloqueados/entities/cliente-bloqueado.entity';
import { DanoAlquiler } from 'src/modules/danos/entities/dano-alquiler.entity';
import { DocumentoUsuario } from 'src/modules/documentos-usuario/entities/documento-usuario.entity';
import { PenalidadAlquiler } from 'src/modules/penalidades/entities/penalidad-alquiler.entity';
import { PenalidadesModule } from 'src/modules/penalidades/penalidades.module';
import { AlquileresService } from './alquileres.service';
import { AlquileresController } from './alquileres.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Alquiler,
      AlquilerServicio,
      Vehiculo,
      User,
      ServicioAdicional,
      Inspeccion,
      Pago,
      ClienteBloqueado,
      DanoAlquiler,
      DocumentoUsuario,
      PenalidadAlquiler,
    ]),
    PenalidadesModule,
  ],
  controllers: [AlquileresController],
  providers: [AlquileresService],
  exports: [AlquileresService],
})
export class AlquileresModule {}
