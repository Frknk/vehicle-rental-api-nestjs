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

  @Column({
    type: 'varchar',
    length: 20,
    default: 'PENDIENTE',
  })
  estado_validacion: EstadoValidacion;

  @Column({ type: 'varchar', length: 500, nullable: true })
  observaciones: string | null;

  @Column({ type: 'bit', default: false })
  tiene_licencia: boolean;

  @Column({ type: 'bit', default: false })
  licencia_validada: boolean;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
