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
import { EmpresaService } from './empresas.service';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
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

@Controller('empresas')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class EmpresaController {
  constructor(private readonly empresaService: EmpresaService) {}

  @Post()
  @Requiere(PermisosCodigo.Empresa.Create)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createEmpresaDto: CreateEmpresaDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.empresaService.create(createEmpresaDto, user);
    return createSuccessResponse(
      data,
      'Empresa creada correctamente',
      HttpStatus.CREATED,
    );
  }

  @Get()
  @Public()
  @Requiere(PermisosCodigo.Empresa.View)
  async findAll(
    @Query() query: PaginationQueryDto,
    @CurrentUser() user?: AuthUser,
  ) {
    const result = await this.empresaService.findAll(query, user);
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

  @Get('sin-administrador')
  @Requiere(PermisosCodigo.Empresa.View)
  async findSinAdministrador(@CurrentUser() user: AuthUser) {
    const data = await this.empresaService.findSinAdministrador(user);
    return createSuccessResponse(
      data,
      'Empresas sin administrador obtenidas correctamente',
    );
  }

  @Get(':id')
  @Requiere(PermisosCodigo.Empresa.View)
  async findOne(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.empresaService.findOne(id, user);
    return createSuccessResponse(data, 'Empresa obtenida correctamente');
  }

  @Patch(':id')
  @Requiere(PermisosCodigo.Empresa.Update)
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() updateEmpresaDto: UpdateEmpresaDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.empresaService.update(id, updateEmpresaDto, user);
    return createSuccessResponse(data, 'Empresa actualizada correctamente');
  }

  @Delete(':id')
  @Requiere(PermisosCodigo.Empresa.Delete)
  async remove(
    @Param('id', ParseUUIDAllPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.empresaService.remove(id, user);
    return createSuccessResponse(null, result.message);
  }
}
