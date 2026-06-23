import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { CalificacionesService } from './calificaciones.service';
import { CreateCalificacionDto } from './dto/create-calificacion.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@Controller('calificaciones')
@UseGuards(JwtAuthGuard)
export class CalificacionesController {
  constructor(private readonly service: CalificacionesService) {}

  @Post()
  async create(@Body() dto: CreateCalificacionDto) {
    const data = await this.service.createOrUpdate(dto);
    return createSuccessResponse(data, 'Calificación registrada');
  }

  @Get('alquiler/:alquilerId')
  async findByAlquiler(
    @Param('alquilerId', ParseUUIDAllPipe) alquilerId: string,
  ) {
    const data = await this.service.findByAlquiler(alquilerId);
    return createSuccessResponse(data, 'Calificación obtenida');
  }
}
