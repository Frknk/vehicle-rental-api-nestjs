import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Unique,
} from 'typeorm';
import { Alquiler } from 'src/database/entities/alquiler.entity';

@Unique(['alquiler_id'])
@Entity('contratos_alquiler')
export class ContratoAlquiler {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column()
  alquiler_id: string;

  @Column({ type: 'varbinary', length: 'max', nullable: true })
  archivo: Buffer | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  url_archivo: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nombre_archivo: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  mime_type: string | null;

  @Column({ type: 'bit', default: false })
  acepta_terminos: boolean;

  @Column({ type: 'bit', default: false })
  acepta_politica_danos: boolean;

  @Column({ type: 'bit', default: false })
  acepta_contrato: boolean;

  @Column({ type: 'datetime2', default: () => 'SYSDATETIME()' })
  fecha_firma: Date;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
