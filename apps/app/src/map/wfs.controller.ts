import { Controller, Get, Param, Query, Res, Req, Post, Body, Inject } from '@nestjs/common';
import { Response, Request } from 'express';
import { ClientProxy } from '@nestjs/microservices';

@Controller('services/map')
export class WFSController {
  constructor(@Inject('SERVICE_WFS') private readonly wfsServiceClient: ClientProxy) {}

  @Get(':mapId/wfs.xml')
  async GetCapabilities(@Param('mapId') mapId: string, @Res() req: Request, @Res() res: Response) {
    const protocol = req.protocol;
    const hostname = req.headers.host;
    const content = await this.wfsServiceClient.send('GetCapabilities', { mapId, hostname: `${protocol}://${hostname}/` }).toPromise();
    console.log(content);
    return res.set('Content-Type', 'text/xml').send(content);
  }

  //WFS
  @Get(':mapId/wfs')
  async GetFeature(
    @Param('mapId')
    mapId: string,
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
    const outputFormat = query['OUTPUTFORMAT'];
    const srsName = query['SRSNAME'];
    const bbox = query['BBOX'];
    const typename = query['TYPENAME'];
    const maxFeatures = parseInt(query['MAXFEATURES']);
    const count = parseInt(query['COUNT']);

    console.log('service:', service);
    console.log('request:', request);
    console.log('version:', version);
    console.log('outputFormat:', outputFormat);
    console.log('srsNmae:', srsName);
    console.log('bbox:', bbox);
    console.log('typename:', typename);
    console.log('maxFeatures:', maxFeatures);
    console.log('count:', count);

    // console.log('width:', width);
    // console.log('height:', height);

    if (!request || request === 'GetCapabilities') {
      return this.GetCapabilities(mapId, req, res);
    } else if (request === 'GetFeature') {
      const buffer = await this.wfsServiceClient.send('GetFeature', { mapId: mapId, bbox: bbox, srsName: srsName, maxFeatures: maxFeatures || count }).toPromise();
      return res.json(buffer);
    } else {
      throw new Error(`REQUEST:${request} Not Implemented`);
    }
  }
}

@Controller('api')
export class APIWFSController {
  constructor(@Inject('SERVICE_WFS') private readonly wfsServiceClient: ClientProxy) {}

  @Post('add/wfs')
  addService(@Body() dto: { id: string; path: string }) {
    return this.wfsServiceClient.send('addService', dto).toPromise();
  }

  @Post('delete/wfs')
  deleteService(@Body() dto: { service: string; id: string }) {
    return this.wfsServiceClient.send('deleteService', dto).toPromise();
  }

  @Get('list/wfs')
  getList() {
    return this.wfsServiceClient.send('getList', {}).toPromise();
  }
}
