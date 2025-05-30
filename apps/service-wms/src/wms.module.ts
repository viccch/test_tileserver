import { Module } from '@nestjs/common';
import { WMSController,APIWMSController } from './wms.controller';
import { WMSService } from '../../../src/map/wms.service';

@Module({
  imports: [],
  controllers: [WMSController,APIWMSController],
  providers: [WMSService],
})
export class WMSServiceModule {}
