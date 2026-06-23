import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
  Unique,
} from 'typeorm';
import { ServicioAdicional } from 'src/database/entities/servicio-adicional.entity';
import { Reserva } from './reserva.entity';

@Entity('reserva_servicios')
@Unique(['reserva_id', 'servicio_id'])
export class ReservaServicio {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Reserva, (r) => r.servicios, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reserva_id' })
  reserva: Reserva;

  @Column()
  reserva_id: string;

  @ManyToOne(() => ServicioAdicional, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'servicio_id' })
  servicio: ServicioAdicional;

  @Column()
  servicio_id: string;

  @Column({ type: 'varchar', length: 100 })
  nombre_servicio: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio_aplicado: number;

  @Column({ type: 'int', default: 1 })
  cantidad: number;
}
