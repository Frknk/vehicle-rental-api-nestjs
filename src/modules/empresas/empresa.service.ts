import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Empresa } from 'src/database/entities/empresa.entity';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';

@Injectable()
export class EmpresaService {

  constructor(
    @InjectRepository(Empresa)
    private readonly empresaRepository: Repository<Empresa>,
  ) {}

  // Mantener compatibilidad con método anterior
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

  async findAll() {
    return this.empresaRepository.find();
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