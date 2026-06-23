import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { User } from 'src/database/entities/user.entity';

@Index(['alquiler_id', 'fecha_cambio'])
@Entity('historial_estado_alquileres')
export class HistorialEstadoAlquiler {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column()
  alquiler_id: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  estado_anterior: string | null;

  @Column({ type: 'varchar', length: 30 })
  estado_nuevo: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  motivo: string | null;

  @ManyToOne(() => User, { onDelete: 'NO ACTION', nullable: true })
  @JoinColumn({ name: 'usuario_id' })
  usuario: User | null;

  @Column({ nullable: true })
  usuario_id: string | null;

  @Column({ type: 'datetime2', default: () => 'SYSDATETIME()' })
  fecha_cambio: Date;
}
