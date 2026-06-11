import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Alquiler } from 'src/modules/alquileres/entities/alquiler.entity';

@Entity('danos_alquiler')
export class DanoAlquiler {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column()
  alquiler_id: string;

  @Column({ type: 'varchar', length: 500 })
  descripcion: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  costo: number;

  @Column({ type: 'bit', default: false })
  aprobado: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  foto_url: string | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
