import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Devolucion } from './devolucion.entity';

@Index(['devolucion_id'])
@Entity('devolucion_fotos')
export class DevolucionFoto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Devolucion, (d) => d.fotos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'devolucion_id' })
  devolucion: Devolucion;

  @Column()
  devolucion_id: string;

  @Column({ type: 'varbinary', length: 'max', nullable: true })
  foto: Buffer | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  url: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nombre_archivo: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  mime_type: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  tipo_foto: string | null;

  @Column({ type: 'int', default: 1 })
  orden: number;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
