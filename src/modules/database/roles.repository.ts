import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from 'src/database/entities/role.entity';

@Injectable()
export class RolesRepository {
  constructor(
    @InjectRepository(Role)
    private readonly repo: Repository<Role>,
  ) {}

  async findById(id: string): Promise<Role | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByName(name: string): Promise<Role | null> {
    return this.repo.findOne({ where: { nombre: name } });
  }

  async findAll(): Promise<Role[]> {
    return this.repo.find();
  }

  async save(data: Partial<Role>): Promise<Role> {
    return this.repo.save(data);
  }

  async update(id: string, data: Partial<Role>): Promise<void> {
    await this.repo.update(id, data);
  }
}
