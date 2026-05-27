import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('empresas')
export class Empresa {

  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Un solo administrador por empresa (regla de negocio). */
  @Column({
    type: 'uniqueidentifier',
    nullable: true,
    unique: true,
  })
  admin_usuario_id: string | null;

  @ManyToOne(() => User, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'admin_usuario_id' })
  admin_usuario: User | null;

  // RUC Perú = 11 dígitos
  @Column({
    type: 'varchar',
    length: 11,
    unique: true,
  })
  ruc: string;

  @Column({
    type: 'varchar',
    length: 150,
  })
  nombre: string;

  @Column({
    type: 'varchar',
    length: 250,
  })
  direccion: string;

  @Column({
    type: 'varchar',
    length: 20,
  })
  telefono: string;

  @Column({
    type: 'varchar',
    length: 120,
    unique: true,
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    default: null,
  })
  logo: string | null;

  @Column({
    type: 'bit',
    default: true,
  })
  esta_activa: boolean;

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
}