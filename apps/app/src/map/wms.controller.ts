import { Controller, Get, Param, Query, Req, Res, Post, Body, Inject } from '@nestjs/common';
import { Response, Request } from 'express';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';

@Controller('services/map')
export class WMSController {
  constructor(@Inject('SERVICE_WMS') private readonly wmsServiceClient: ClientProxy) {}

  @Get(':mapId/wms.xml')
  async GetCapabilities(@Param('mapId') mapId: string, @Req() req: Request, @Res() res: Response) {
    const protocol = req.protocol;
    const hostname = req.headers.host;
    // console.log(host);
    const content = await this.wmsServiceClient.send('GetCapabilities', { mapId: mapId, hostname: `${protocol}://${hostname}/` }).toPromise();
    // console.log(content);
    return res.set('Content-Type', 'text/xml').send(content);
  }

  //WMS
  @Get(':mapId/wms')
  async Get_WMS_Entrance(
    @Param('mapId') mapId: string,
    // @Query('bbox')
    // bbox: string,
    // @Query('width', ParseIntPipe)
    // width: number,
    // @Query('height', ParseIntPipe)
    // height: number,
    // @Query('format')
    // format: string,
    // @Query('srs')
    // srs: string,
    @Req()
    req: Request,
    @Res()
    res: Response,
    @Query() query: Record<string, string>,
  ) {
    // OGC 允许参数大小写不敏感
    query = Object.keys(query)
      .sort()
      .reverse()
      .reduce(
        (acc, key) => {
          acc[key.toUpperCase()] = query[key];
          return acc;
        },
        {} as Record<string, string>,
      );
    console.log('upperCaseQuery:', query);

    const service = query['SERVICE'];
    const request = query['REQUEST'];
    const version = query['VERSION'];
    const format = query['FORMAT'];
    const srs = query['SRS'];
    const bbox = query['BBOX'];
    const width = parseInt(query['WIDTH']);
    const height = parseInt(query['HEIGHT']);

    console.log('service:', service);
    console.log('request:', request);
    console.log('version:', version);
    console.log('format:', format);
    console.log('srs:', srs);
    console.log('bbox:', bbox);
    console.log('width:', width);
    console.log('height:', height);

    if (!request || request === 'GetCapabilities') {
      return this.GetCapabilities(mapId, req, res);
    } else if (request === 'GetMap') {
      const buffer = Buffer.from(await this.wmsServiceClient.send('GetMap', { mapId, bbox, width, height, format, srs }).toPromise());
      return res.set('Content-Type', 'image/png').send(buffer);
    } else {
      throw new Error(`REQUEST:${request} Not Implemented`);
    }
  }
}

@Controller('api')
export class APIWMSController {
  constructor(@Inject('SERVICE_WMS') private readonly wmsServiceClient: ClientProxy) {}

  @Post('add/wms')
  addService(@Body() dto: { id: string; path: string }) {
    return this.wmsServiceClient.send('addService', dto).toPromise();
  }

  @Post('delete/wms')
  deleteService(@Body() dto: { service: string; id: string }) {
    return this.wmsServiceClient.send('deleteService', dto).toPromise();
  }

  @Get('list/wms')
  getListWMS() {
    return this.wmsServiceClient.send('getList', {}).toPromise();
  }
}
