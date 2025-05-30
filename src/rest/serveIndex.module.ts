import { Module } from '@nestjs/common';
import { NestModule, MiddlewareConsumer } from '@nestjs/common';
import serveIndex from 'serve-index';
import { ConfigService } from '../config.service';

@Module({})
export class ServeIndexModule implements NestModule {
  constructor() {}

  configure(consumer: MiddlewareConsumer) {
    consumer.apply(serveIndex(ConfigService.get_REST_DATA_DIR(), { icons: true })).forRoutes('/REST');
  }
}
