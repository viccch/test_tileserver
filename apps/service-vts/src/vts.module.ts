import { Module } from '@nestjs/common';
import { APIController, ServeStyleController } from './vts.controller';
import { ServeStyleService } from '../../../src/serveStyles/serveStyle.service';

@Module({
  imports: [],
  controllers: [APIController, ServeStyleController],
  providers: [ServeStyleService],
})
export class VTSServiceModule {}
