import { Module } from '@nestjs/common';
import { WFSController,APIWFSController } from './wfs.controller';
import { WFSService } from '../../../src/map/wfs.service';

@Module({
  imports: [],
  controllers: [WFSController,APIWFSController],
  providers: [WFSService],
})
export class WFSServiceModule {}
