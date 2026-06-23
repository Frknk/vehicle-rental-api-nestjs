import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder, DeepPartial } from 'typeorm';
import { Pago } from 'src/database/entities/pago.entity';
import { Reserva } from 'src/database/entities/reserva.entity';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { User } from 'src/database/entities/user.entity';

@Injectable()
export class PagosRepository {
  constructor(
    @InjectRepository(Pago)
    private readonly repo: Repository<Pago>,
    @InjectRepository(Reserva)
    private readonly reservaRepo: Repository<Reserva>,
    @InjectRepository(Alquiler)
    private readonly alquilerRepo: Repository<Alquiler>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  create(data: DeepPartial<Pago>): Pago {
    return this.repo.create(data);
  }

  save(entity: Pago): Promise<Pago> {
    return this.repo.save(entity);
  }

  async findById(
    id: string,
    relations?: Record<string, boolean>,
  ): Promise<Pago | null> {
    return this.repo.findOne({ where: { id }, relations });
  }

  createQueryBuilder(alias: string): SelectQueryBuilder<Pago> {
    return this.repo.createQueryBuilder(alias);
  }
}
