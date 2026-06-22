import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('configuracion_penalidades')
export class ConfiguracionPenalidad {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50 })
  tipo_penalidad: string;

  @Column({ type: 'varchar', length: 200 })
  concepto: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto: number;

  @Column({ type: 'varchar', length: 50 })
  unidad_medida: string;

  @Column({ type: 'bit', default: true })
  activo: boolean;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
