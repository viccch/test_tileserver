import { Controller, Get, Param, ParseIntPipe, Req, Res, Post, Body, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Response, Request } from 'express';

@Controller('services/mrt')
export class MrtController {
  constructor(@Inject('SERVICE_MRT') private readonly mrtService: ClientProxy) {}

  @Get(':mapId/tile.json')
  async getTileJson(@Param('mapId') mapId: string, @Req() req: Request, @Res() res: Response) {
    const jsonstr = await this.mrtService.send('GetTileJson', mapId).toPromise(); // getTileJson(mapId);
    console.log(req);
    const host = req.headers.host;
    const protocol = req.protocol;
    const r_jsonstr = jsonstr.replace(/{{host}}/g, `${protocol}://${host}/mrt`);
    res.setHeader('Content-Type', 'application/json').send(r_jsonstr);
  }

  @Get(':mapId/:z/:x/:y.mrt')
  async Get_Tile_XYZ(@Param('mapId') mapId: string, @Param('x', ParseIntPipe) x: number, @Param('y', ParseIntPipe) y: number, @Param('z', ParseIntPipe) z: number, @Res() res: Response) {
    const buffer = Buffer.from(await this.mrtService.send('GetTile', { mapId, x, y, z }).toPromise());
    res.setHeader('Content-Type', 'application/octet-stream').send(buffer);
  }
}

@Controller('api')
export class APIController {
  constructor(@Inject('SERVICE_MRT') private readonly client: ClientProxy) {}

  @Post('add/mrt')
  addService(@Body() dto: { id: string; path: string }) {
    return this.client.send('addService', dto).toPromise();
  }

  @Post('delete/mrt')
  deleteService(@Body() dto: { service: string; id: string }) {
    return this.client.send('deleteService', dto).toPromise();
  }

  @Get('list/mrt')
  getList() {
    return this.client.send('getList', {}).toPromise();
  }
}
