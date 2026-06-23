import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';

@Entity('categorias_vehiculos')
export class CategoriaVehiculo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 80, unique: true })
  nombre: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  descripcion: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio_diario_base: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  tarifa_km_extra: number;

  @Column({ type: 'int', nullable: true })
  km_incluidos_por_dia: number | null;

  @Column({ type: 'bit', default: true })
  esta_activa: boolean;

  @OneToMany(() => Vehiculo, (v) => v.categoria)
  vehiculos: Vehiculo[];

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
