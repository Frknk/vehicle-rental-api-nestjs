import { Entity, PrimaryColumn, ManyToOne, JoinColumn, Column } from 'typeorm';
import { Alquiler } from 'src/modules/alquileres/entities/alquiler.entity';
import { ServicioAdicional } from './servicio-adicional.entity';

@Entity('alquiler_servicios')
export class AlquilerServicio {
  @PrimaryColumn()
  alquiler_id: string;

  @PrimaryColumn()
  servicio_adicional_id: string;

  @ManyToOne(() => Alquiler, (a) => a.servicios, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'alquiler_id' })
  alquiler: Alquiler;

  @ManyToOne(() => ServicioAdicional)
  @JoinColumn({ name: 'servicio_adicional_id' })
  servicio_adicional: ServicioAdicional;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio_aplicado: number;

  @Column({ type: 'int', default: 1 })
  cantidad: number;
}
