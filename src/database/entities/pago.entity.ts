import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Reserva } from 'src/database/entities/reserva.entity';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { User } from 'src/database/entities/user.entity';

@Entity('pagos')
export class Pago {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Reserva, (r) => r.pagos, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'reserva_id' })
  reserva: Reserva;

  @Column()
  reserva_id: string;

  @ManyToOne(() => Alquiler, { nullable: true, onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler | null;

  @Column({ nullable: true })
  alquiler_id: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'empleado_id' })
  empleado: User | null;

  @Column({ nullable: true })
  empleado_id: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto: number;

  @Column({ type: 'varchar', length: 30, nullable: true })
  metodo_pago: string | null;

  @Column({ type: 'varchar', length: 30 })
  tipo_pago: string;

  @Column({ type: 'varchar', length: 30, default: 'PENDIENTE' })
  estado_pago: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  transaccion_referencia: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  comprobante_url: string | null;

  @Column({ type: 'datetime2', nullable: true })
  fecha_pago: Date | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
