import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Alquiler } from 'src/database/entities/alquiler.entity';

@Entity('incidencias_alquiler')
export class IncidenciaAlquiler {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column()
  alquiler_id: string;

  @Column({ type: 'uniqueidentifier' })
  reportado_por_id: string;

  @Column({ type: 'varchar', length: 50 })
  tipo: string;

  @Column({ type: 'varchar', length: 700 })
  descripcion: string;

  @Column({ type: 'varchar', length: 20, default: 'MEDIA' })
  prioridad: string;

  @Column({ type: 'varchar', length: 30, default: 'REGISTRADA' })
  estado: string;

  @Column({ type: 'datetime2', nullable: true })
  fecha_incidente: Date | null;

  @Column({ type: 'datetime2', default: () => 'SYSDATETIME()' })
  fecha_reporte: Date;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
