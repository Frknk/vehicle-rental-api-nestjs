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

export enum AlquilerEstado {
  PENDIENTE_ENTREGA = 'PENDIENTE_ENTREGA',
  EN_CURSO = 'EN_CURSO',
  PENDIENTE_DEVOLUCION = 'PENDIENTE_DEVOLUCION',
  PENDIENTE_LIQUIDACION = 'PENDIENTE_LIQUIDACION',
  FINALIZADO = 'FINALIZADO',
  CANCELADO = 'CANCELADO',
}

@Entity('alquileres')
export class Alquiler {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Reserva, (r) => r.alquileres, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'reserva_id' })
  reserva: Reserva;

  @Column()
  reserva_id: string;

  @Column({
    type: 'varchar',
    length: 30,
    default: AlquilerEstado.PENDIENTE_ENTREGA,
  })
  estado: AlquilerEstado;

  @Column({ type: 'datetime2', nullable: true })
  fecha_inicio_real: Date | null;

  @Column({ type: 'datetime2', nullable: true })
  fecha_fin_real: Date | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
