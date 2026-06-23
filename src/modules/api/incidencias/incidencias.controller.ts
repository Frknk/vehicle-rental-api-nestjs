import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { IncidenciasService } from './incidencias.service';
import { CreateIncidenciaDto } from './dto/create-incidencia.dto';
import { UpdateIncidenciaDto } from './dto/update-incidencia.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('incidencias')
@UseGuards(JwtAuthGuard)
export class IncidenciasController {
  constructor(private readonly service: IncidenciasService) {}

  @Post()
  async create(
    @Body() dto: CreateIncidenciaDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.create(dto, user);
    return createSuccessResponse(data, 'Incidencia registrada');
  }

  @Get()
  async findAll(@CurrentUser() user: AuthUser) {
    const data = await this.service.findAll(user);
    return createSuccessResponse(data, 'Incidencias obtenidas');
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.findOne(id, user);
    return createSuccessResponse(data, 'Incidencia obtenida');
  }

  @Get('alquiler/:alquilerId')
  async findByAlquiler(
    @Param('alquilerId', ParseUUIDAllPipe) alquilerId: string,
  ) {
    const data = await this.service.findByAlquiler(alquilerId);
    return createSuccessResponse(data, 'Incidencias obtenidas');
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdateIncidenciaDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.service.update(id, dto, user);
    return createSuccessResponse(data, 'Incidencia actualizada');
  }
}
