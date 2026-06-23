import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { DocumentosUsuarioService } from './documentos-usuario.service';
import { SubirDocumentoDto } from './dto/subir-documento.dto';
import { ValidarDocumentoDto } from './dto/validar-documento.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { createSuccessResponse } from 'src/common/responses/success.response';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('documentos-usuario')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DocumentosUsuarioController {
  constructor(private readonly documentosService: DocumentosUsuarioService) {}

  @Post('subir')
  @Requiere(PermisosCodigo.Perfil.Update)
  async subir(@Body() dto: SubirDocumentoDto, @CurrentUser() user: AuthUser) {
    const data = await this.documentosService.subir(dto, user);
    return createSuccessResponse(data, 'Documento subido correctamente');
  }

  @Get()
  @Requiere(PermisosCodigo.Perfil.View)
  async listar(@CurrentUser() user: AuthUser) {
    const data = await this.documentosService.listar(user);
    return createSuccessResponse(data, 'Documentos obtenidos correctamente');
  }

  @Get(':id')
  @Requiere(PermisosCodigo.Perfil.View)
  async obtener(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    const data = await this.documentosService.obtener(id, user);
    return createSuccessResponse(data, 'Documento obtenido correctamente');
  }

  @Post(':id/validar')
  @Requiere(PermisosCodigo.Perfil.Update)
  async validar(@Param('id') id: string, @Body() dto: ValidarDocumentoDto) {
    const data = await this.documentosService.validarManual(id, dto);
    return createSuccessResponse(data, 'Documento validado correctamente');
  }
}
