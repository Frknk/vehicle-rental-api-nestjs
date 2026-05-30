import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Modulo } from './modulo.entity';
import { Role } from 'src/modules/roles/entities/role.entity';

@Entity('permisos')
export class Permiso {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 80, unique: true })
  codigo: string;

  @Column({ type: 'varchar', length: 30 })
  accion: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  descripcion: string | null;

  @ManyToOne(() => Modulo, (modulo) => modulo.permisos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'modulo_id' })
  modulo: Modulo;

  @Column({ type: 'uniqueidentifier' })
  modulo_id: string;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @ManyToMany(() => Role, (role) => role.permisos)
  roles: Role[];
}
