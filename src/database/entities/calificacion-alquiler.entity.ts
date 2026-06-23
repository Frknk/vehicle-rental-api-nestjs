import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from 'src/database/entities/user.entity';

@Entity('calificaciones_alquiler')
export class CalificacionAlquiler {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  alquiler_id: string;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'cliente_id' })
  cliente: User;

  @Column({ type: 'uniqueidentifier' })
  cliente_id: string;

  @Column({ type: 'int', nullable: true })
  puntuacion_cliente: number | null;

  @Column({ type: 'varchar', length: 700, nullable: true })
  comentario_cliente: string | null;

  @Column({ type: 'int', nullable: true })
  puntuacion_empresa: number | null;

  @Column({ type: 'varchar', length: 700, nullable: true })
  comentario_empresa: string | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
