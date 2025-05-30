import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ServeStaticModule } from '@nestjs/serve-static';

import { ConfigService } from '../../../src/config.service';
import { FileTreeModule } from '../../../src/filetree/filetree.module';
import { LoggerMiddleware } from '../../../src/logger.middleware';
import { UploadModule } from '../../../src/upload/upload.module';
import { ServeIndexModule } from '../../../src/rest/serveIndex.module';
import { ModelModule } from '../../../src/rest/model.module';
import { TerrainModule } from '../../../src/rest/terrain.module';
import { ServeStyleModule } from '../../../src/serveStyles/serveStyle.module';

// import { VTSModule } from './vts/vts.module';
import { MRTModule } from './mrt/mrt.module';
import { MapModule } from './map/map.module';
import { port_map } from '../../port_map';

@Module({
  imports: [
    // VTSModule,
    MapModule,
    MRTModule,
    FileTreeModule,
    ModelModule,
    UploadModule,
    TerrainModule,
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
  ],
  controllers: [],
  providers: [],
})
// export class AppModule {}
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*'); // 应用到所有路由
  }
}
