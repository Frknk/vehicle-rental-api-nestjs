import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Inspeccion } from './inspeccion.entity';

@Entity('inspecciones_fotos')
export class InspeccionFoto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Inspeccion, (i) => i.fotos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'inspeccion_id' })
  inspeccion: Inspeccion;

  @Column()
  inspeccion_id: string;

  @Column({ type: 'varchar', length: 50 })
  tipo_foto: string;

  @Column({ type: 'varchar', length: 500 })
  url: string;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_subida' })
  fecha_subida: Date;
}
