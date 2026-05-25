import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
} from '@nestjs/common';
import { PerfilesService } from './perfiles.service';
import { UpdatePerfilDto } from './dto/update-perfil.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';

@Controller('perfiles')
export class PerfilesController {

  constructor(private readonly perfilesService: PerfilesService) {}

  @Get()
  async findAll() {
    const data = await this.perfilesService.findAll();
    return createSuccessResponse(data, 'Perfiles obtenidos correctamente');
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.perfilesService.findOne(id);
    return createSuccessResponse(data, 'Perfil obtenido correctamente');
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() updatePerfilDto: UpdatePerfilDto,
  ) {
    const data = await this.perfilesService.update(id, updatePerfilDto);
    return createSuccessResponse(data, 'Perfil actualizado correctamente');
  }
}
