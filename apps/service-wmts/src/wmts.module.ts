import { Module } from '@nestjs/common';
import { WMTSController,APIWMTSController } from './wmts.controller';
import { WMTSService } from '../../../src/map/wmts.service';

@Module({
  imports: [],
  controllers: [WMTSController,APIWMTSController],
  providers: [WMTSService],
})
export class WMTSServiceModule {}
