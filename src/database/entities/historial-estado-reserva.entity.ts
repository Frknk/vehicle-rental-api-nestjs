import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Reserva } from 'src/database/entities/reserva.entity';
import { User } from 'src/database/entities/user.entity';

@Index(['reserva_id', 'fecha_cambio'])
@Entity('historial_estado_reservas')
export class HistorialEstadoReserva {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Reserva, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reserva_id' })
  reserva: Reserva;

  @Column()
  reserva_id: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  estado_anterior: string | null;

  @Column({ type: 'varchar', length: 30 })
  estado_nuevo: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  motivo: string | null;

  @ManyToOne(() => User, { onDelete: 'NO ACTION', nullable: true })
  @JoinColumn({ name: 'usuario_id' })
  usuario: User | null;

  @Column({ nullable: true })
  usuario_id: string | null;

  @Column({ type: 'datetime2', default: () => 'SYSDATETIME()' })
  fecha_cambio: Date;
}
