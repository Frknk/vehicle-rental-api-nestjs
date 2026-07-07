import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  RelationId,
  VersionColumn,
} from 'typeorm';
import { CategoriaVehiculo } from 'src/database/entities/categoria-vehiculo.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { VehiculoEstadoOperativo } from 'src/database/entities/vehiculo-estado-operativo.entity';
import { VehiculoEstado } from 'src/database/enums/vehiculo-estado.enum';
import { TransmisionVehiculo } from 'src/database/enums/transmision-vehiculo.enum';
import { CombustibleVehiculo } from 'src/database/enums/combustible-vehiculo.enum';

@Entity('vehiculos')
export class Vehiculo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => CategoriaVehiculo, (c) => c.vehiculos, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'categoria_id' })
  categoria: CategoriaVehiculo;

  @RelationId((vehiculo: Vehiculo) => vehiculo.categoria)
  categoria_id: string;

  @ManyToOne(() => Sucursal, (s) => s.vehiculos, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'sucursal_actual_id' })
  sucursal_actual: Sucursal;

  @RelationId((vehiculo: Vehiculo) => vehiculo.sucursal_actual)
  sucursal_actual_id: string;

  @ManyToOne(() => Empresa, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'empresa_id' })
  empresa: Empresa;

  @RelationId((vehiculo: Vehiculo) => vehiculo.empresa)
  empresa_id: string;

  @Column({ type: 'varchar', length: 15, unique: true })
  placa: string;

  @Column({ type: 'varchar', length: 50 })
  marca: string;

  @Column({ type: 'varchar', length: 50 })
  modelo: string;

  @Column({ type: 'int' })
  anio: number;

  @Column({ type: 'varchar', length: 30 })
  color: string;

  @Column({ type: 'int', default: 0 })
  kilometraje: number;

  @Column({ type: 'int', default: 100 })
  combustible_actual_pct: number;

  @Column({ type: 'varchar', length: 20 })
  transmision: TransmisionVehiculo;

  @Column({ type: 'varchar', length: 20 })
  combustible: CombustibleVehiculo;

  @Column({ type: 'int', default: 5 })
  capacidad_pasajeros: number;

  @Column({ type: 'int', default: 5 })
  numero_puertas: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  precio_diario_personalizado: number | null;

  @Column({
    type: 'varchar',
    length: 30,
    default: VehiculoEstado.DISPONIBLE,
  })
  estado: VehiculoEstado;

  @OneToOne(() => VehiculoEstadoOperativo, (veo) => veo.vehiculo)
  estado_operativo: VehiculoEstadoOperativo;

  @Column({ type: 'varchar', length: 255, nullable: true })
  foto_url: string | null;

  @VersionColumn({ default: 1 })
  version: number;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
