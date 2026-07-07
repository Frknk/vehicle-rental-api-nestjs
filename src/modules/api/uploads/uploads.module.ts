import { Module } from '@nestjs/common';
import { UploadsController } from './uploads.controller';
import { DiskSpaceInterceptor } from 'src/common/interceptors/disk-space.interceptor';

@Module({
    controllers: [UploadsController],
    providers: [DiskSpaceInterceptor],
})
export class UploadsModule { }
