import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  RelationId,
} from 'typeorm';

import { User } from 'src/modules/users/entities/user.entity';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';

@Entity('perfiles')
@Index('UQ_perfiles_dni_not_null', ['dni'], {
  unique: true,
  where: '[dni] IS NOT NULL',
})
export class Perfil {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'uniqueidentifier',
    unique: true,
  })
  usuario_id: string;

  @OneToOne(() => User, (user) => user.perfil, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'usuario_id' })
  usuario: User;

  @ManyToOne(() => Empresa, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'empresa_id' })
  empresa: Empresa | null;

  @ManyToOne(() => Sucursal, (s) => s.perfiles, {
    nullable: true,
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'sucursal_id' })
  sucursal: Sucursal | null;

  @RelationId((perfil: Perfil) => perfil.sucursal)
  sucursal_id: string | null;

  @Column({
    type: 'varchar',
    length: 100,
  })
  nombres: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  apellido_paterno: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  apellido_materno: string;

  @Column({
    type: 'varchar',
    length: 8,
    nullable: true,
  })
  dni: string | null;

  @Column({
    type: 'date',
    nullable: true,
  })
  fecha_nacimiento: Date | null;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  telefono: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  genero: string | null;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  direccion: string | null;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  foto_url: string | null;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  cargo: string | null;

  @Column({ type: 'bit', default: false })
  dni_validado: boolean;

  @Column({ type: 'bit', default: false })
  perfil_validado: boolean;

  @Column({ type: 'bit', default: false })
  puede_alquilar: boolean;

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
