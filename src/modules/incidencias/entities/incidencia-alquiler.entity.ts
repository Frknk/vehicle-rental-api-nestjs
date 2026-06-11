import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Alquiler } from 'src/modules/alquileres/entities/alquiler.entity';
import { User } from 'src/modules/users/entities/user.entity';

@Entity('incidencias_alquiler')
export class IncidenciaAlquiler {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column()
  alquiler_id: string;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'usuario_id' })
  usuario: User;

  @Column()
  usuario_id: string;

  @Column({ type: 'varchar', length: 30 })
  tipo: string;

  @Column({ type: 'varchar', length: 500 })
  comentario: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  foto_url: string | null;

  @Column({ type: 'varchar', length: 20, default: 'MEDIA' })
  prioridad: string;

  @Column({ type: 'varchar', length: 20, default: 'PENDIENTE' })
  estado: string;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
