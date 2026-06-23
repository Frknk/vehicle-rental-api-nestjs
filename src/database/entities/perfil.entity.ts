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

import { User } from 'src/database/entities/user.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';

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
    nullable: true,
  })
  apellido_materno: string | null;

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
    length: 250,
    nullable: true,
  })
  direccion: string | null;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  foto_url: string | null;

  @Column({
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  licencia_numero: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  licencia_categoria: string | null;

  @Column({
    type: 'date',
    nullable: true,
  })
  licencia_vencimiento: Date | null;

  @Column({
    type: 'bit',
    default: false,
  })
  licencia_validada: boolean;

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
