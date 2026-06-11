import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Alquiler } from 'src/modules/alquileres/entities/alquiler.entity';
import { User } from 'src/modules/users/entities/user.entity';

@Entity('inspecciones')
export class Inspeccion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Alquiler, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @Column()
  alquiler_id: string;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'inspector_id' })
  inspector: User;

  @Column()
  inspector_id: string;

  @Column({ type: 'varchar', length: 20 })
  tipo_inspeccion: string;

  @Column({ type: 'datetime2', default: () => 'SYSDATETIME()' })
  fecha_inspeccion: Date;

  @Column({ type: 'int' })
  kilometraje: number;

  @Column({ type: 'varchar', length: 10 })
  nivel_combustible: string;

  @Column({ type: 'bit', default: true })
  tiene_llanta_repuesto: boolean;

  @Column({ type: 'bit', default: true })
  tiene_gata_herramientas: boolean;

  @Column({ type: 'bit', default: true })
  tiene_triangulo_seguridad: boolean;

  @Column({ type: 'varchar', length: 255, default: 'SIN DAÑOS' })
  estado_carroceria: string;

  @Column({ type: 'varchar', length: 255, default: 'LIMPIO Y EN ORDEN' })
  estado_interior: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  observaciones: string | null;

  @Column({ type: 'nvarchar', length: 'max', nullable: true })
  fotos_json_urls: string | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
