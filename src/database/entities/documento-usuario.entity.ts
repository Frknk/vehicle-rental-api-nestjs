import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export const TIPOS_DOCUMENTO = [
  'DNI_FRONTAL',
  'DNI_REVERSO',
  'DNI',
  'LICENCIA',
  'SELFIE',
  'CONTRATO',
  'OTRO',
] as const;
export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[number];

export const ESTADOS_VALIDACION = [
  'PENDIENTE',
  'APROBADO',
  'RECHAZADO',
  'VENCIDO',
] as const;
export type EstadoValidacion = (typeof ESTADOS_VALIDACION)[number];

@Entity('documentos_usuario')
export class DocumentoUsuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uniqueidentifier' })
  usuario_id: string;

  @Column({ type: 'varchar', length: 30 })
  tipo_documento: TipoDocumento;

  @Column({
    type: 'varbinary',
    length: 'max',
    nullable: true,
  })
  archivo: Buffer | null;

  @Column({ type: 'nvarchar', length: 'max', nullable: true })
  archivo_url: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nombre_archivo: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  mime_type: string | null;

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

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
