import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  RelationId,
} from 'typeorm';
import { CategoriaVehiculo } from 'src/modules/categorias-vehiculos/entities/categoria-vehiculo.entity';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { VehiculoEstado } from 'src/modules/vehiculos/enum/vehiculo-estado.enum';
import { TransmisionVehiculo } from 'src/modules/vehiculos/enum/transmision-vehiculo.enum';
import { CombustibleVehiculo } from 'src/modules/vehiculos/enum/combustible-vehiculo.enum';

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

  @Column({ type: 'varchar', length: 255, nullable: true })
  foto_url: string | null;

  @Column({
    type: 'nvarchar',
    length: 'max',
    nullable: true,
    transformer: {
      to: (value: object | null) => (value ? JSON.stringify(value) : null),
      from: (value: string | null) => (value ? JSON.parse(value) : null),
    },
  })
  soat_vigente: object | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
