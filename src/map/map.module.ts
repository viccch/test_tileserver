import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { MapService } from './map.service';
import { WMSService } from './wms.service';
import { WMTSService } from './wmts.service';
import { WFSService } from './wfs.service';
import { MapController } from './map.controller';
import { APIWMSController, WMSController } from './wms.controller';
import { APIWMTSController, WMTSController } from './wmts.controller';
import { APIWFSController, WFSController } from './wfs.controller';
import { createConcurrencyLimiterMiddleware } from '../concurrency-limiter.middleware';

@Module({
  providers: [MapService, WMSService, WMTSService, WFSService],
  controllers: [MapController, WMSController, WMTSController, WFSController, APIWMTSController, APIWMSController, APIWFSController],
})
export class MapModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(createConcurrencyLimiterMiddleware(5)).forRoutes({ path: 'map/:mapId/wms', method: RequestMethod.GET });
  }
}
