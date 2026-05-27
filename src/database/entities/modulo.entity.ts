import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Permiso } from './permiso.entity';

@Entity('modulos')
export class Modulo {

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  codigo: string;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  descripcion: string | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @OneToMany(() => Permiso, (permiso) => permiso.modulo)
  permisos: Permiso[];
}
