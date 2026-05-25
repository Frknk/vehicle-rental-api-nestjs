import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('empresas')
export class Empresa {

  @PrimaryGeneratedColumn('uuid')
  id: string;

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