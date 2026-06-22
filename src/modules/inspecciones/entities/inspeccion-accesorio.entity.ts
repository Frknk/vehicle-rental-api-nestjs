import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Inspeccion } from './inspeccion.entity';

@Entity('inspecciones_accesorios')
export class InspeccionAccesorio {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Inspeccion, (i) => i.accesorios, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'inspeccion_id' })
  inspeccion: Inspeccion;

  @Column()
  inspeccion_id: string;

  @Column({ type: 'varchar', length: 100 })
  nombre_accesorio: string;

  @Column({ type: 'bit', default: true })
  presente: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  observacion: string | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
