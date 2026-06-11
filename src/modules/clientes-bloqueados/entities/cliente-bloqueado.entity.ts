import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from 'src/modules/users/entities/user.entity';

@Entity('clientes_bloqueados')
export class ClienteBloqueado {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'cliente_id' })
  cliente: User;

  @Column({ unique: true })
  cliente_id: string;

  @Column({ type: 'varchar', length: 500 })
  motivo: string;

  @Column({ type: 'datetime2', default: () => 'SYSDATETIME()' })
  fecha_bloqueo: Date;

  @Column({ type: 'datetime2', nullable: true })
  fecha_desbloqueo: Date | null;

  @Column({ type: 'bit', default: true })
  esta_activo: boolean;
}
