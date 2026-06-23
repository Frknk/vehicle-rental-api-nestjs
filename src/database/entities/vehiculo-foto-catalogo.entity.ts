import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';

@Index(['vehiculo_id'])
@Entity('vehiculo_fotos_catalogo')
export class VehiculoFotoCatalogo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Vehiculo, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'vehiculo_id' })
  vehiculo: Vehiculo;

  @Column()
  vehiculo_id: string;

  @Column({ type: 'varchar', length: 500 })
  foto_url: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  tipo_foto: string | null;

  @Column({ type: 'int', default: 1 })
  orden: number;

  @Column({ type: 'bit', default: false })
  es_principal: boolean;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_creacion' })
  fecha_creacion: Date;
}
