import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from 'src/modules/users/entities/user.entity';

export const TIPOS_DOCUMENTO = ['DNI_FRONTAL', 'DNI_REVERSO'] as const;
export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[number];

export const ESTADOS_VALIDACION = [
  'PENDIENTE',
  'APROBADO',
  'RECHAZADO',
  'OBSERVADO',
] as const;
export type EstadoValidacion = (typeof ESTADOS_VALIDACION)[number];

@Entity('documentos_identidad')
export class DocumentoIdentidad {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uniqueidentifier' })
  usuario_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id' })
  usuario: User;

  @Column({ type: 'varchar', length: 20 })
  tipo_documento: TipoDocumento;

  @Column({ type: 'nvarchar', length: 'max' })
  archivo_url: string;

  @Column({ type: 'nvarchar', length: 'max', nullable: true })
  texto_extraido: string | null;

  @Column({ type: 'varchar', length: 8, nullable: true })
  dni_extraido: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  primer_apellido_extraido: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  segundo_apellido_extraido: string | null;

  @Column({ type: 'date', nullable: true })
  fecha_nacimiento_extraida: Date | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'PENDIENTE',
  })
  estado_validacion: EstadoValidacion;

  @Column({ type: 'varchar', length: 500, nullable: true })
  observaciones: string | null;

  @Column({ type: 'uniqueidentifier', nullable: true })
  validado_por: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'validado_por' })
  validador: User | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
