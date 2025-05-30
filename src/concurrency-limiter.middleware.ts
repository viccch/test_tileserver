import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class ConcurrencyLimiterMiddleware implements NestMiddleware {
  private activeRequests: number = 0;
  private readonly maxConcurrentRequests: number = 20;
  private readonly queue: (() => void)[] = [];

  constructor(maxConcurrentRequests: number) {
    this.maxConcurrentRequests = maxConcurrentRequests;
  }

  use(req: Request, res: Response, next: NextFunction) {
    if (this.activeRequests >= this.maxConcurrentRequests) {
      this.queue.push(() => this.processRequest(req, res, next));
    } else {
      this.processRequest(req, res, next);
    }
  }

  private processRequest(req: Request, res: Response, next: NextFunction) {
    this.activeRequests++;
    res.on('finish', () => {
      this.activeRequests--;
      if (this.queue.length > 0) {
        const nextRequest = this.queue.shift();
        if (nextRequest) {
          nextRequest();
        }
      }
    });
    next();
  }
}

export function createConcurrencyLimiterMiddleware(maxConcurrentRequests: number) {
  return (req, res, next) => {
    const middleware = new ConcurrencyLimiterMiddleware(maxConcurrentRequests);
    middleware.use(req, res, next);
  };
}
