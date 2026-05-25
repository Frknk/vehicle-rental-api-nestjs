import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Role } from '../roles/role.entity';

@Entity('usuarios')
export class User {

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    unique: true,
  })
  email: string;

  @Column()
  password_hash: string;

  @ManyToOne(() => Role)
  @JoinColumn({
    name: 'rol_id',
  })
  role: Role;
}