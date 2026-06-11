import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Alquiler } from 'src/modules/alquileres/entities/alquiler.entity';

@Entity('pagos')
export class Pago {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column()
  alquiler_id: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto: number;

  @Column({ type: 'varchar', length: 30 })
  metodo_pago: string;

  @Column({ type: 'varchar', length: 30, default: 'PENDIENTE' })
  estado_pago: string;

  @Column({ type: 'varchar', length: 30, default: 'SALDO' })
  tipo_pago: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  transaccion_referencia: string | null;

  @Column({ type: 'datetime2', nullable: true })
  fecha_pago: Date | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
