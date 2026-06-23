import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
  Index,
  CreateDateColumn,
} from 'typeorm';
import { Reserva } from './reserva.entity';

@Entity('reserva_conductores_adicionales')
@Index(['reserva_id'])
export class ReservaConductor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Reserva, (r) => r.conductores, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reserva_id' })
  reserva: Reserva;

  @Column()
  reserva_id: string;

  @Column({ type: 'varchar', length: 100 })
  nombres: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  apellido_paterno: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  apellido_materno: string | null;

  @Column({ type: 'varchar', length: 15 })
  dni: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  licencia_numero: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  precio_adicional: number;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
