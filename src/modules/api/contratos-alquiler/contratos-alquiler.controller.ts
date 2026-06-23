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
  UseGuards,
} from '@nestjs/common';
import { ContratosAlquilerService } from './contratos-alquiler.service';
import { CreateContratoAlquilerDto } from './dto/create-contrato-alquiler.dto';
import { UpdateContratoAlquilerDto } from './dto/update-contrato-alquiler.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('contratos-alquiler')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ContratosAlquilerController {
  constructor(private readonly service: ContratosAlquilerService) {}

  @Post()
  @Requiere(PermisosCodigo.Vehiculo.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateContratoAlquilerDto) {
    const data = await this.service.create(dto);
    return createSuccessResponse(
      data,
      'Contrato registrado',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Public()
  async findAll(@Query() query: { page?: number; limit?: number }) {
    const result = await this.service.findAll(query);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Contratos obtenidos',
    );
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.service.findOne(id);
    return createSuccessResponse(data, 'Contrato obtenido');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdateContratoAlquilerDto,
  ) {
    const data = await this.service.update(id, dto);
    return createSuccessResponse(data, 'Contrato actualizado');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Vehiculo.Delete)
  async remove(@Param('id', ParseUUIDAllPipe) id: string) {
    const result = await this.service.remove(id);
    return createSuccessResponse(null, result.message);
  }
}
