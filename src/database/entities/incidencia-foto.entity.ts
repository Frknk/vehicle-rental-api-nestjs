import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { IncidenciaAlquiler } from 'src/database/entities/incidencia-alquiler.entity';

@Index(['incidencia_id'])
@Entity('incidencia_fotos')
export class IncidenciaFoto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => IncidenciaAlquiler, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'incidencia_id' })
  incidencia: IncidenciaAlquiler;

  @Column()
  incidencia_id: string;

  @Column({ type: 'varbinary', length: 'max' })
  foto: Buffer;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nombre_archivo: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  mime_type: string | null;

  @Column({ type: 'int', default: 1 })
  orden: number;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
