import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';

@Entity('vehiculo_estado_operativo')
export class VehiculoEstadoOperativo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Vehiculo, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'vehiculo_id' })
  vehiculo: Vehiculo;

  @Index({ unique: true })
  @Column()
  vehiculo_id: string;

  @Column({ type: 'bit', default: true })
  limpio: boolean;

  @Column({ type: 'bit', default: true })
  desinfectado: boolean;

  @Column({ type: 'varchar', length: 20, default: 'COMPLETO' })
  tanque_combustible: string;

  @Column({ type: 'bit', default: true })
  soat_vigente: boolean;

  @Column({ type: 'bit', default: true })
  revision_tecnica_vigente: boolean;

  @Column({ type: 'bit', default: true })
  sin_danos_visibles: boolean;

  @Column({ type: 'bit', default: true })
  llanta_repuesto: boolean;

  @Column({ type: 'bit', default: true })
  gata: boolean;

  @Column({ type: 'bit', default: true })
  llave_ruedas: boolean;

  @Column({ type: 'bit', default: true })
  triangulo_seguridad: boolean;

  @Column({ type: 'bit', default: true })
  extintor: boolean;

  @Column({ type: 'bit', default: true })
  botiquin: boolean;

  @Column({ type: 'datetime2', default: () => 'SYSDATETIME()' })
  fecha_actualizacion: Date;
}
