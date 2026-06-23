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
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { User } from 'src/database/entities/user.entity';

@Index(['vehiculo_id', 'estado'])
@Entity('tareas_operativas_vehiculo')
export class TareaOperativaVehiculo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Vehiculo, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'vehiculo_id' })
  vehiculo: Vehiculo;

  @Column()
  vehiculo_id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'NO ACTION', nullable: true })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler | null;

  @Column({ nullable: true })
  alquiler_id: string | null;

  @ManyToOne(() => Sucursal, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'sucursal_id' })
  sucursal: Sucursal;

  @Column()
  sucursal_id: string;

  @Column({ type: 'varchar', length: 30 })
  tipo_tarea: string;

  @Column({ type: 'varchar', length: 700, nullable: true })
  descripcion: string | null;

  @Column({ type: 'varchar', length: 30, default: 'PENDIENTE' })
  estado: string;

  @ManyToOne(() => User, { onDelete: 'NO ACTION', nullable: true })
  @JoinColumn({ name: 'asignado_a_id' })
  asignado_a: User | null;

  @Column({ nullable: true })
  asignado_a_id: string | null;

  @Column({ type: 'datetime2', nullable: true })
  fecha_programada: Date | null;

  @Column({ type: 'datetime2', nullable: true })
  fecha_inicio: Date | null;

  @Column({ type: 'datetime2', nullable: true })
  fecha_fin: Date | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
