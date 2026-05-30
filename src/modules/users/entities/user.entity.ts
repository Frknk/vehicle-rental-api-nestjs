import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Role } from 'src/modules/roles/entities/role.entity';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';

@Entity('usuarios')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    length: 120,
    unique: true,
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 255,
  })
  password_hash: string;

  @ManyToOne(() => Role, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    name: 'rol_id',
  })
  role: Role | null;

  @Column({
    type: 'bit',
    default: false,
  })
  perfil_completado: boolean;

  @Column({
    type: 'bit',
    default: true,
  })
  esta_activo: boolean;

  @Column({
    type: 'datetime2',
    nullable: true,
  })
  ultimo_login: Date | null;

  @CreateDateColumn({
    type: 'datetime2',
    name: 'fecha_creacion',
  })
  fecha_creacion: Date;

  @UpdateDateColumn({
    type: 'datetime2',
    name: 'fecha_actualizacion',
  })
  fecha_actualizacion: Date;

  @OneToOne(() => Perfil, (perfil) => perfil.usuario)
  perfil: Perfil;
}
