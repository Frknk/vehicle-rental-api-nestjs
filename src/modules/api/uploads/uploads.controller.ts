import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  MaxFileSizeValidator,
  ParseFilePipe,
  FileTypeValidator,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { v4 as uuid } from 'uuid';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Requiere } from 'src/common/decorators/requiere.decorator';
import { PermisosCodigo } from 'src/modules/api/permisos/constants/permisos.constants';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { DiskSpaceInterceptor } from 'src/common/interceptors/disk-space.interceptor';

@Controller('uploads')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UploadsController {
  @Post('inspeccion')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  @UseInterceptors(
    DiskSpaceInterceptor,
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), 'uploads', 'inspecciones'),
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname);
          cb(null, `${uuid()}${ext}`);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  uploadInspeccionFoto(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: '.(jpg|jpeg|png|webp)' }),
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Archivo no proporcionado');
    const url = `/uploads/inspecciones/${file.filename}`;
    return createSuccessResponse(
      { url, filename: file.filename },
      'Foto subida correctamente',
    );
  }

  @Post('contrato')
  @Requiere(PermisosCodigo.Vehiculo.Update)
  @UseInterceptors(
    DiskSpaceInterceptor,
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), 'uploads', 'contratos'),
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname);
          cb(null, `${uuid()}${ext}`);
        },
      }),
      limits: { fileSize: 20 * 1024 * 1024 },
    }),
  )
  uploadContrato(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 20 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: '.(pdf)' }),
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Archivo no proporcionado');
    const url = `/uploads/contratos/${file.filename}`;
    return createSuccessResponse(
      {
        url,
        filename: file.filename,
        nombre_archivo: file.originalname,
        mime_type: file.mimetype,
      },
      'Contrato subido correctamente',
    );
  }
}
