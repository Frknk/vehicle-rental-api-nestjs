import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Empresa } from 'src/database/entities/empresa.entity';

@Entity('empleados_sucursales')
@Index('UQ_empleado_sucursal_activa', ['empleado_id', 'sucursal_id'], {
  unique: true,
  where: 'esta_activo = 1',
})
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

  @Column({
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  cargo: string | null;

  @CreateDateColumn({ type: 'datetime2', name: 'fecha_asignacion' })
  fecha_asignacion: Date;

  @Column({ type: 'datetime2', nullable: true })
  fecha_terminacion: Date | null;

  @Column({ type: 'bit', default: true })
  esta_activo: boolean;
}
