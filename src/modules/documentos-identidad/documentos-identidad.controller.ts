import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { DocumentosIdentidadService } from './documentos-identidad.service';
import { SubirDocumentoDto } from './dto/subir-documento.dto';
import { ValidarDocumentoDto } from './dto/validar-documento.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { createSuccessResponse } from 'src/common/responses/success.response';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('documentos-identidad')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DocumentosIdentidadController {
  constructor(
    private readonly documentosService: DocumentosIdentidadService,
  ) {}

  @Post('subir')
  @Requiere(PermisosCodigo.Perfil.Update)
  async subir(
    @Body() dto: SubirDocumentoDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.documentosService.subir(dto, user);
    return createSuccessResponse(data, 'Documento subido correctamente');
  }

  @Get()
  @Requiere(PermisosCodigo.Perfil.View)
  async listar(@CurrentUser() user: AuthUser) {
    const data = await this.documentosService.obtenerDocumentos(user);
    return createSuccessResponse(
      data,
      'Documentos obtenidos correctamente',
    );
  }

  @Get('estado')
  @Requiere(PermisosCodigo.Perfil.View)
  async estado(@CurrentUser() user: AuthUser) {
    const data = await this.documentosService.obtenerEstadoValidacion(user);
    return createSuccessResponse(
      data,
      'Estado de validación obtenido correctamente',
    );
  }

  @Get(':id')
  @Requiere(PermisosCodigo.Perfil.View)
  async obtener(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.documentosService.obtenerDocumento(id, user);
    return createSuccessResponse(data, 'Documento obtenido correctamente');
  }

  @Post(':id/validar')
  @Requiere(PermisosCodigo.Perfil.Update)
  async validar(
    @Param('id') id: string,
    @Body() dto: ValidarDocumentoDto,
    @CurrentUser() user: AuthUser,
  ) {
    const data = await this.documentosService.validarManual(id, dto, user);
    return createSuccessResponse(
      data,
      'Documento validado correctamente',
    );
  }
}
