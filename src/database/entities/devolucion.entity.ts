import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  Unique,
} from 'typeorm';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { User } from 'src/database/entities/user.entity';
import { DevolucionFoto } from './devolucion-foto.entity';

@Unique(['alquiler_id'])
@Entity('devoluciones')
export class Devolucion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column()
  alquiler_id: string;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'empleado_id' })
  empleado: User;

  @Column()
  empleado_id: string;

  @Column({ type: 'int' })
  kilometraje_final: number;

  @Column({ type: 'int' })
  combustible_final_pct: number;

  @Column({ type: 'bit', default: true })
  limpio: boolean;

  @Column({ type: 'bit', default: true })
  sin_danos_visibles: boolean;

  @Column({ type: 'bit', default: true })
  llanta_repuesto: boolean;

  @Column({ type: 'bit', default: true })
  gata: boolean;

  @Column({ type: 'bit', default: true })
  llave_ruedas: boolean;

  @Column({ type: 'bit', default: true })
  triangulo_seguridad: boolean;

  @Column({ type: 'bit', default: true })
  extintor: boolean;

  @Column({ type: 'bit', default: true })
  botiquin: boolean;

  @Column({ type: 'bit', default: false })
  danos_detectados: boolean;

  @Column({ type: 'bit', default: false })
  combustible_menor_detectado: boolean;

  @Column({ type: 'bit', default: false })
  requiere_limpieza: boolean;

  @Column({ type: 'varchar', length: 700, nullable: true })
  observaciones: string | null;

  @Column({ type: 'datetime2', default: () => 'SYSDATETIME()' })
  fecha_devolucion: Date;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @OneToMany(() => DevolucionFoto, (foto) => foto.devolucion, { cascade: true })
  fotos: DevolucionFoto[];
}
