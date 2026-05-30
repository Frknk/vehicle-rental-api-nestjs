import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  RelationId,
} from 'typeorm';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';

@Entity('sucursales')
export class Sucursal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Empresa, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'empresa_id' })
  empresa: Empresa;

  @RelationId((sucursal: Sucursal) => sucursal.empresa)
  empresa_id: string;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'varchar', length: 250 })
  direccion: string;

  @Column({ type: 'varchar', length: 100 })
  ciudad: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefono: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  email: string | null;

  @Column({
    type: 'decimal',
    precision: 18,
    scale: 15,
    nullable: true,
  })
  longitud: number | null;

  @Column({
    type: 'decimal',
    precision: 18,
    scale: 15,
    nullable: true,
  })
  latitud: number | null;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    default: null,
  })
  foto_sucursal: string | null;

  @Column({ type: 'bit', default: true })
  esta_activa: boolean;

  @OneToMany(() => Vehiculo, (v) => v.sucursal_actual)
  vehiculos: Vehiculo[];

  @OneToMany(() => Perfil, (p) => p.sucursal)
  perfiles: Perfil[];

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ type: 'datetime2', name: 'fecha_actualizacion' })
  fecha_actualizacion: Date;
}
