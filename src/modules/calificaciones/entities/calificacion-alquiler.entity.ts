import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Alquiler } from 'src/modules/alquileres/entities/alquiler.entity';

@Entity('calificaciones_alquiler')
export class CalificacionAlquiler {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column({ unique: true })
  alquiler_id: string;

  @Column({ type: 'int', nullable: true })
  cliente_calificacion: number | null;

  @Column({ type: 'int', nullable: true })
  empresa_calificacion: number | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  cliente_comentario: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  empresa_comentario: string | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
