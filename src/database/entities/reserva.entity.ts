import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { Pago } from 'src/database/entities/pago.entity';
import { ReservaServicio } from './reserva-servicio.entity';
import { ReservaConductor } from './reserva-conductor.entity';

export enum ReservaEstado {
  RESERVADA_TEMPORAL = 'RESERVADA_TEMPORAL',
  PENDIENTE_PAGO_RESERVA = 'PENDIENTE_PAGO_RESERVA',
  RESERVADA = 'RESERVADA',
  PENDIENTE_PAGO_SALDO = 'PENDIENTE_PAGO_SALDO',
  PAGADA = 'PAGADA',
  EN_CURSO = 'EN_CURSO',
  PENDIENTE_LIQUIDACION = 'PENDIENTE_LIQUIDACION',
  FINALIZADA = 'FINALIZADA',
  CANCELADA = 'CANCELADA',
  VENCIDA = 'VENCIDA',
}

@Entity('reservas')
export class Reserva {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 30, unique: true })
  codigo_reserva: string;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'cliente_id' })
  cliente: User;

  @Column()
  cliente_id: string;

  @ManyToOne(() => Vehiculo, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'vehiculo_id' })
  vehiculo: Vehiculo;

  @Column()
  vehiculo_id: string;

  @ManyToOne(() => Sucursal, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'sucursal_recojo_id' })
  sucursal_recojo: Sucursal;

  @Column()
  sucursal_recojo_id: string;

  @ManyToOne(() => Sucursal, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'sucursal_devolucion_id' })
  sucursal_devolucion: Sucursal;

  @Column()
  sucursal_devolucion_id: string;

  @Column({ type: 'datetime2' })
  fecha_reserva: Date;

  @Column({ type: 'datetime2' })
  fecha_inicio_programada: Date;

  @Column({ type: 'datetime2' })
  fecha_fin_programada: Date;

  @Column({ type: 'int' })
  dias_solicitados: number;

  @Column({ type: 'datetime2', nullable: true })
  bloqueo_expira_en: Date | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  tarifa_diaria_aplicada: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto_alquiler_base: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto_servicios_adicionales: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto_conductores_adic: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto_impuestos: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto_descuento: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto_total_estimado: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  monto_reserva_aplicado: number;

  @Column({
    type: 'varchar',
    length: 30,
    default: ReservaEstado.RESERVADA_TEMPORAL,
  })
  estado: ReservaEstado;

  @Column({ type: 'varchar', length: 500, nullable: true })
  observaciones: string | null;

  @OneToMany(() => ReservaServicio, (rs) => rs.reserva, { cascade: true })
  servicios: ReservaServicio[];

  @OneToMany(() => ReservaConductor, (rc) => rc.reserva, { cascade: true })
  conductores: ReservaConductor[];

  @OneToMany(() => Pago, (p) => p.reserva)
  pagos: Pago[];

  @OneToMany(() => Alquiler, (a) => a.reserva)
  alquileres: Alquiler[];

  @VersionColumn({ default: 1 })
  version: number;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
