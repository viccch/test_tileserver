import { Injectable, MiddlewareConsumer, Module, NestMiddleware, RequestMethod } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { getDirList } from './jqueryFileTree';
// import { FileTreeController } from './filetree.controller';

@Injectable()
class FileTreeMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    getDirList(req, res);
    next();
  }
}

@Module({
  // imports: [],
  // controllers: [FileTreeController],
})
// export class FileTreeModule {}
export class FileTreeModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(FileTreeMiddleware).forRoutes({ path: '/api/filetree', method: RequestMethod.POST });
  }
}
