import { ServeStaticModule } from '@nestjs/serve-static';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MapModule } from './map/map.module';
import { ConfigService } from './config.service';
import { ServeIndexModule } from './rest/serveIndex.module';
import { ServeStyleModule } from './serveStyles/serveStyle.module';
import { MrtModule } from './mrt/mrt.module';
import { FileTreeModule } from './filetree/filetree.module';
import { LoggerMiddleware } from './logger.middleware';
import { UploadModule } from './upload/upload.module';
import { ModelModule } from './rest/model.module';
import { TerrainModule } from './rest/terrain.module';

@Module({
  imports: [
    UploadModule,
    FileTreeModule,
    // MrtModule,
    ServeStyleModule,
    ServeIndexModule,
    ServeStaticModule.forRootAsync({
      useFactory: () => [
        {
          rootPath: ConfigService.get_RESOURCES_DIR(),
          serveRoot: '/',
        },
        {
          rootPath: ConfigService.get_REST_DATA_DIR(),
          serveRoot: '/rest',
          serveStaticOptions: {
            index: false,
          },
        },
      ],
    }),
    MapModule,
    ModelModule,
    TerrainModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
// export class AppModule {}
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*'); // 应用到所有路由
  }
}
