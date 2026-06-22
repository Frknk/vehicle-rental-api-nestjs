import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Alquiler } from 'src/modules/alquileres/entities/alquiler.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { InspeccionAccesorio } from './inspeccion-accesorio.entity';
import { InspeccionFoto } from './inspeccion-foto.entity';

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

  @Column({ type: 'varchar', length: 255, default: 'SIN DAÑOS' })
  estado_carroceria: string;

  @Column({ type: 'varchar', length: 255, default: 'LIMPIO Y EN ORDEN' })
  estado_interior: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  observaciones: string | null;

  @OneToMany(() => InspeccionAccesorio, (a) => a.inspeccion, { cascade: true })
  accesorios: InspeccionAccesorio[];

  @OneToMany(() => InspeccionFoto, (f) => f.inspeccion, { cascade: true })
  fotos: InspeccionFoto[];

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
