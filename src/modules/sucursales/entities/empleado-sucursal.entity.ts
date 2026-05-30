import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from 'src/modules/users/entities/user.entity';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';

@Entity('empleados_sucursales')
@Unique('UQ_empleado_sucursal_activa', [
  'empleado_id',
  'sucursal_id',
  'esta_activo',
])
export class EmpleadoSucursal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uniqueidentifier' })
  empleado_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'empleado_id' })
  empleado: User;

  @Column({ type: 'uniqueidentifier' })
  sucursal_id: string;

  @ManyToOne(() => Sucursal, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sucursal_id' })
  sucursal: Sucursal;

  @Column({ type: 'uniqueidentifier' })
  empresa_id: string;

  @ManyToOne(() => Empresa, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'empresa_id' })
  empresa: Empresa;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_asignacion' })
  fecha_asignacion: Date;

  @Column({ type: 'datetime2', nullable: true })
  fecha_terminacion: Date | null;

  @Column({ type: 'bit', default: true })
  esta_activo: boolean;
}
