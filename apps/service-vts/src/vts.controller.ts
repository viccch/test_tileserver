import { Controller, Get, Req, Res, Next } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ServeStyleService } from '../../../src/serveStyles/serveStyle.service';
import { start as server } from '../../../src/serveStyles/server';
import express from 'express';
import { MessagePattern } from '@nestjs/microservices';

@Controller('services/vts')
export class ServeStyleController {
  private app: express.Express;

  constructor(private readonly serveStyleService: ServeStyleService) {
    const opts = this.serveStyleService.getOptions();
    this.app = server(opts);
  }

  // @Get('*')
  // // @MessagePattern('handleRequest')
  // handleRequest(@Req() req: Request, @Res() res: Response, @Next() next: NextFunction) {
  //   express().use('/services/vts', this.app)(req, res, next);
  // }

  @MessagePattern('data_zxy')
  async data_zxy(data: { id: string; z: number; x: number; y: number; format: string }) {
    // return fetch
  }

  @MessagePattern('data_json')
  async data_json(id: string) {
    // console.log(id);
    // return 'ok';
    
  }
}

@Controller('api')
export class APIController {
  constructor(private readonly vtsService: ServeStyleService) {}

  // @Post('add/vts')
  // addService(@Body() dto: { id: string; path: string }) {
  //   const { id, path } = dto;
  //   console.log(id, path);
  //   console.log(dto);

  //   {
  //     const item /*: IItem_model*/ = { $: { ...dto } };
  //     ConfigService.getConfig().root.services[0].model[0].item.push(item);
  //     ConfigService.saveConfig();
  //   }
  // }

  // @Get('list/vts')
  @MessagePattern('getList')
  getList() {
    return { data: this.vtsService.getData(), styles: this.vtsService.getStyles() };
  }
}
