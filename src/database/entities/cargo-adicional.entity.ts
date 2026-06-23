import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { Devolucion } from 'src/database/entities/devolucion.entity';
import { Pago } from 'src/database/entities/pago.entity';

@Index(['alquiler_id'])
@Index(['estado'])
@Entity('cargos_adicionales')
export class CargoAdicional {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column()
  alquiler_id: string;

  @ManyToOne(() => Devolucion, { nullable: true, onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'devolucion_id' })
  devolucion: Devolucion | null;

  @Column({ nullable: true })
  devolucion_id: string | null;

  @ManyToOne(() => Pago, { nullable: true, onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'pago_id' })
  pago: Pago | null;

  @Column({ nullable: true })
  pago_id: string | null;

  @Column({ type: 'varchar', length: 40 })
  tipo_cargo: string;

  @Column({ type: 'varchar', length: 700 })
  descripcion: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 1 })
  cantidad: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  precio_unitario: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto: number;

  @Column({ type: 'varchar', length: 30, default: 'PENDIENTE' })
  estado: string;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
