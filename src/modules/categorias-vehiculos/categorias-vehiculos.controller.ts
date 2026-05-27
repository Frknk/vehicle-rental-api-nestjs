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
import { CategoriasVehiculosService } from './categorias-vehiculos.service';
import { CreateCategoriaVehiculoDto } from './dto/create-categoria-vehiculo.dto';
import { UpdateCategoriaVehiculoDto } from './dto/update-categoria-vehiculo.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { createPaginationResponse } from 'src/common/responses/pagination.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('categorias-vehiculos')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class CategoriasVehiculosController {
  constructor(
    private readonly categoriasService: CategoriasVehiculosService,
  ) {}

  @Post()
  @Requiere(PermisosCodigo.CategoriaVehiculo.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateCategoriaVehiculoDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.categoriasService.create(dto, user);
    return createSuccessResponse(
      data,
      'Categoría creada correctamente',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Requiere(PermisosCodigo.CategoriaVehiculo.View)
  async findAll(@Query() query: PaginationQueryDto) {
    const result = await this.categoriasService.findAll(query);
    return createPaginationResponse(
      result.data,
      { page: result.page, limit: result.limit, total: result.total },
      'Categorías obtenidas correctamente',
    );
  }

  @Get(':id')
  @Requiere(PermisosCodigo.CategoriaVehiculo.View)
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.categoriasService.findOne(id);
    return createSuccessResponse(data, 'Categoría obtenida correctamente');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.CategoriaVehiculo.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() dto: UpdateCategoriaVehiculoDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.categoriasService.update(id, dto, user);
    return createSuccessResponse(data, 'Categoría actualizada correctamente');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.CategoriaVehiculo.Delete)
  async remove(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.categoriasService.remove(id, user);
    return createSuccessResponse(null, result.message);
  }
}
