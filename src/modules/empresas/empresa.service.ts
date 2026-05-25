import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Empresa } from 'src/database/entities/empresa.entity';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

@Injectable()
export class EmpresaService {

  constructor(
    @InjectRepository(Empresa)
    private readonly empresaRepository: Repository<Empresa>,
  ) {}

  async createEmpresa(
    nombre: string,
    ruc: string,
    direccion: string,
    telefono: string,
    email: string,
    logo: string,
  ) {
    const empresa = this.empresaRepository.create({
      nombre,
      ruc,
      direccion,
      telefono,
      email,
      logo,
    });
    return this.empresaRepository.save(empresa);
  }

  async create(dto: CreateEmpresaDto) {
    const empresa = this.empresaRepository.create(dto);
    return this.empresaRepository.save(empresa);
  }

  async findAll(query?: PaginationQueryDto) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.empresaRepository.findAndCount({
      skip,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string) {
    const empresa = await this.empresaRepository.findOne({ where: { id } });
    if (!empresa) {
      throw new NotFoundException(`Empresa con ID ${id} no encontrada`);
    }
    return empresa;
  }

  async update(id: string, dto: UpdateEmpresaDto) {
    const empresa = await this.findOne(id);
    const updatedEmpresa = this.empresaRepository.merge(empresa, dto);
    return this.empresaRepository.save(updatedEmpresa);
  }

  async remove(id: string) {
    const empresa = await this.findOne(id);
    await this.empresaRepository.remove(empresa);
    return { message: 'Empresa eliminada exitosamente' };
  }
}