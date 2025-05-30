import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { MrtService } from './mrt.service';
import { MrtController, APIController } from './mrt.controller';
import { createConcurrencyLimiterMiddleware } from '../concurrency-limiter.middleware';

@Module({
  providers: [MrtService],
  controllers: [MrtController, APIController],
})
export class MrtModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(createConcurrencyLimiterMiddleware(15)).forRoutes({ path: 'mrt/:mapId/:z/:x/:y.mrt', method: RequestMethod.GET });
  }
}
