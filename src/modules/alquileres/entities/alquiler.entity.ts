import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from 'src/modules/users/entities/user.entity';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { AlquilerServicio } from 'src/modules/servicios-adicionales/entities/alquiler-servicio.entity';
import { Inspeccion } from 'src/modules/inspecciones/entities/inspeccion.entity';
import { Pago } from 'src/modules/pagos/entities/pago.entity';
import { IncidenciaAlquiler } from 'src/modules/incidencias/entities/incidencia-alquiler.entity';
import { DanoAlquiler } from 'src/modules/danos/entities/dano-alquiler.entity';
import { CalificacionAlquiler } from 'src/modules/calificaciones/entities/calificacion-alquiler.entity';
import { PenalidadAlquiler } from 'src/modules/penalidades/entities/penalidad-alquiler.entity';

export enum AlquilerEstado {
  PENDIENTE_PAGO = 'PENDIENTE_PAGO',
  RESERVADO = 'RESERVADO',
  CONFIRMADO = 'CONFIRMADO',
  LISTO_ENTREGA = 'LISTO_ENTREGA',
  ENTREGADO_PROCESO = 'ENTREGADO_PROCESO',
  EN_REVISION = 'EN_REVISION',
  DEVUELTO_COMPLETADO = 'DEVUELTO_COMPLETADO',
  CANCELADO = 'CANCELADO',
  INCUMPLIDO = 'INCUMPLIDO',
}

@Entity('alquileres')
export class Alquiler {
  @PrimaryGeneratedColumn('uuid')
  id: string;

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

  @Column({ type: 'datetime2', nullable: true })
  fecha_retorno_real: Date | null;

  @Column({ type: 'int' })
  kilometraje_inicial: number;

  @Column({ type: 'int', nullable: true })
  kilometraje_final: number | null;

  @Column({ type: 'varchar', length: 10 })
  nivel_combustible_inicial: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  nivel_combustible_final: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  tarifa_diaria_aplicada: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto_alquiler_base: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  monto_servicios_adicionales: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  monto_impuestos: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  monto_descuento: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto_total: number;

  @Column({ type: 'int', default: 1 })
  dias_solicitados: number;

  @Column({
    type: 'varchar',
    length: 30,
    default: AlquilerEstado.PENDIENTE_PAGO,
  })
  estado: AlquilerEstado;

  @Column({ type: 'varchar', length: 500, nullable: true })
  observaciones: string | null;

  @OneToMany(() => AlquilerServicio, (as) => as.alquiler, { cascade: true })
  servicios: AlquilerServicio[];

  @OneToMany(() => Inspeccion, (i) => i.alquiler)
  inspecciones: Inspeccion[];

  @OneToMany(() => Pago, (p) => p.alquiler)
  pagos: Pago[];

  @OneToMany(() => IncidenciaAlquiler, (i) => i.alquiler)
  incidencias: IncidenciaAlquiler[];

  @OneToMany(() => DanoAlquiler, (d) => d.alquiler)
  danos: DanoAlquiler[];

  @OneToMany(() => CalificacionAlquiler, (c) => c.alquiler)
  calificaciones: CalificacionAlquiler[];

  @OneToMany(() => PenalidadAlquiler, (p) => p.alquiler)
  penalidades: PenalidadAlquiler[];

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
