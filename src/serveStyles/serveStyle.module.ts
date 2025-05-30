import { Module } from '@nestjs/common';
import { ServeStyleService } from './serveStyle.service';
import { ServeStyleController, APIController } from './serveStyle.controller';

@Module({
  providers: [ServeStyleService],
  controllers: [ServeStyleController, APIController],
})
export class ServeStyleModule {}
