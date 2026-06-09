import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { SoatService } from './soat.service';

@Module({
  imports: [HttpModule],
  providers: [SoatService],
  exports: [SoatService],
})
export class SoatModule {}
