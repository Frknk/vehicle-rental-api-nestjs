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
import { EntregaFoto } from './entrega-foto.entity';

@Unique(['alquiler_id'])
@Entity('entregas')
export class Entrega {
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
  kilometraje_inicial: number;

  @Column({ type: 'int' })
  combustible_inicial_pct: number;

  @Column({ type: 'varchar', length: 700, nullable: true })
  observaciones: string | null;

  @Column({ type: 'bit', default: false })
  firma_cliente: boolean;

  @Column({ type: 'bit', default: false })
  firma_empleado: boolean;

  @Column({ type: 'datetime2', default: () => 'SYSDATETIME()' })
  fecha_entrega: Date;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @OneToMany(() => EntregaFoto, (foto) => foto.entrega, { cascade: true })
  fotos: EntregaFoto[];
}
