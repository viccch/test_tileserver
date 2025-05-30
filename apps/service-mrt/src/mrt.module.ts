import { Module } from '@nestjs/common';
import { APIController, MrtController } from './mrt.controller';
import { MrtService } from '../../../src/mrt/mrt.service';

@Module({
  imports: [],
  controllers: [APIController, MrtController],
  providers: [MrtService],
})
export class MRTServiceModule {}
