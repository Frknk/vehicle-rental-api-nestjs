import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  Unique,
} from 'typeorm';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { Reserva } from 'src/database/entities/reserva.entity';

@Index(['estado'])
@Unique(['alquiler_id'])
@Entity('liquidaciones_finales')
export class LiquidacionFinal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column()
  alquiler_id: string;

  @ManyToOne(() => Reserva, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'reserva_id' })
  reserva: Reserva;

  @Column()
  reserva_id: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto_total_reserva: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto_cargos_adicionales: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto_pagado_total: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  saldo_final: number;

  @Column({ type: 'varchar', length: 30, default: 'PENDIENTE' })
  estado: string;

  @Column({ type: 'varchar', length: 700, nullable: true })
  observaciones: string | null;

  @Column({ type: 'datetime2', default: () => 'SYSDATETIME()' })
  fecha_liquidacion: Date;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
