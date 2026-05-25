import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EmpresaService } from './empresa.service';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';

@Controller('empresas')
export class EmpresaController {
  constructor(private readonly empresaService: EmpresaService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createEmpresaDto: CreateEmpresaDto) {
    const data = await this.empresaService.create(createEmpresaDto);
    return createSuccessResponse(data, 'Empresa creada correctamente', HttpStatus.CREATED);
  }

  @Get()
  async findAll(@Query() query: PaginationQueryDto) {
    const result = await this.empresaService.findAll(query);
    return createPaginationResponse(
      result.data,
      {
        page: result.page,
        limit: result.limit,
        total: result.total,
      },
      'Empresas obtenidas correctamente',
    );
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.empresaService.findOne(id);
    return createSuccessResponse(data, 'Empresa obtenida correctamente');
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() updateEmpresaDto: UpdateEmpresaDto,
  ) {
    const data = await this.empresaService.update(id, updateEmpresaDto);
    return createSuccessResponse(data, 'Empresa actualizada correctamente');
  }

  @Delete(':id')
  async remove(@Param('id', ParseUUIDAllPipe) id: string) {
    const result = await this.empresaService.remove(id);
    return createSuccessResponse(null, result.message);
  }
}
