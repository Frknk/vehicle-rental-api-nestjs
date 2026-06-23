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
import { VehiculosFotosCatalogoService } from './vehiculo-fotos-catalogo.service';
import { CreateVehiculoFotoCatalogoDto } from './dto/create-vehiculo-foto-catalogo.dto';
import { UpdateVehiculoFotoCatalogoDto } from './dto/update-vehiculo-foto-catalogo.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('vehiculo-fotos-catalogo')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class VehiculosFotosCatalogoController {
  constructor(private readonly service: VehiculosFotosCatalogoService) {}

  @Post()
  @Requiere(PermisosCodigo.Vehiculo.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateVehiculoFotoCatalogoDto) {
    const data = await this.service.create(dto);
    return createSuccessResponse(data, 'Foto registrada', HttpStatus.CREATED);
  }

  @Get()
  @Public()
  async findAll(@Query() query: { page?: number; limit?: number }) {
    const result = await this.service.findAll(query);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Fotos obtenidas',
    );
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.service.findOne(id);
    return createSuccessResponse(data, 'Foto obtenida');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdateVehiculoFotoCatalogoDto,
  ) {
    const data = await this.service.update(id, dto);
    return createSuccessResponse(data, 'Foto actualizada');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Vehiculo.Delete)
  async remove(@Param('id', ParseUUIDAllPipe) id: string) {
    const result = await this.service.remove(id);
    return createSuccessResponse(null, result.message);
  }
}
