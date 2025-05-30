import { Controller, Get, Param, ParseIntPipe, Req, Res, Next, Post, Body, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Response, Request, NextFunction } from 'express';
import express from 'express';

@Controller('services/vts')
export class VTSController {
  constructor(@Inject('SERVICE_VTS') private readonly vtsServiceClient: ClientProxy) {}

  // @Get('data/:id/:z(\\d+)/:x(\\d+)/:y(\\d+).:format([\\w.]+)')
  // async data_zxy(@Param('id') id: string, @Param('z') z: number, @Param('x') x: number, @Param('y') y: number, @Param('format') format: string, @Req() req: Request, @Res() res: Response) {
  //   console.log(id, z, x, y, format);
  //   const buffer = Buffer.from(await this.vtsServiceClient.send('data_zxy', { z, x, y, format }).toPromise());
  //   res.send(buffer);
  // }

  // @Get('data/:id.json')
  // async data_json(@Param('id') id: string, @Req() req: Request, @Res() res: Response) {
  //   const jsonstr = await this.vtsServiceClient.send<string>('data_json', id).toPromise();
  //   res.json(jsonstr);
  // }
}

@Controller('api')
export class APIController {
  constructor(@Inject('SERVICE_VTS') private readonly client: ClientProxy) {}

  @Post('add/vts')
  addService(@Body() dto: { id: string; path: string }) {
    return this.client.send('addService', dto).toPromise();
  }

  @Post('delete/vts')
  deleteService(@Body() dto: { service: string; id: string }) {
    return this.client.send('deleteService', dto).toPromise();
  }

  @Get('list/vts')
  getList() {
    return this.client.send('getList', {}).toPromise();
  }
}
