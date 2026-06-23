import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Modulo } from 'src/database/entities/modulo.entity';
import { CreateModuloDto } from './dto/create-modulo.dto';
import { UpdateModuloDto } from './dto/update-modulo.dto';

@Injectable()
export class ModulosService {
  constructor(
    @InjectRepository(Modulo)
    private readonly moduloRepo: Repository<Modulo>,
  ) {}

  async create(dto: CreateModuloDto): Promise<Modulo> {
    const exists = await this.moduloRepo.findOne({
      where: { codigo: dto.codigo },
    });
    if (exists) {
      throw new ConflictException(
        `Ya existe un módulo con el código ${dto.codigo}`,
      );
    }
    return this.moduloRepo.save(this.moduloRepo.create(dto));
  }

  async findAll(): Promise<Modulo[]> {
    return this.moduloRepo.find({ order: { nombre: 'ASC' } });
  }

  async findOne(id: string): Promise<Modulo> {
    const modulo = await this.moduloRepo.findOne({
      where: { id },
      relations: { permisos: true },
    });
    if (!modulo) {
      throw new NotFoundException(`Módulo con ID ${id} no encontrado`);
    }
    return modulo;
  }

  async update(id: string, dto: UpdateModuloDto): Promise<Modulo> {
    const modulo = await this.findOne(id);
    if (dto.codigo && dto.codigo !== modulo.codigo) {
      const exists = await this.moduloRepo.findOne({
        where: { codigo: dto.codigo },
      });
      if (exists) {
        throw new ConflictException(
          `Ya existe un módulo con el código ${dto.codigo}`,
        );
      }
    }
    Object.assign(modulo, dto);
    return this.moduloRepo.save(modulo);
  }

  async remove(id: string): Promise<void> {
    const modulo = await this.findOne(id);
    await this.moduloRepo.remove(modulo);
  }
}
