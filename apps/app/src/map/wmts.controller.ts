import { Controller, Get, Param, Query, Res, ParseIntPipe, Req, Post, Body, Inject } from '@nestjs/common';
import { Response, Request } from 'express';
import { ClientProxy } from '@nestjs/microservices';
// import { lastValueFrom } from 'rxjs'; // TODO : toPromise() is deprecated

@Controller('services/map')
export class WMTSController {
  constructor(@Inject('SERVICE_WMTS') private readonly wmtsServiceClient: ClientProxy) {}

  @Get(':mapId/wmts.xml')
  async GetCapabilities(@Param('mapId') mapId: string, @Req() req: Request, @Res() res: Response) {
    const protocol = req.protocol;
    const hostname = req.headers.host;
    const content = await this.wmtsServiceClient.send('GetCapabilities', { mapId: mapId, hostname: `${protocol}://${hostname}/` }).toPromise();
    console.log(content);
    return res.set('Content-Type', 'text/xml').send(content);
  }

  @Get(':mapId/wmts')
  async Get_WMTS_Entrance(
    @Param('mapId') mapId: string,
    // @Param() param: Record<string, string>,
    // @Query('SERVICE') service: string,
    // @Query('REQUEST') request: string,
    // @Query('VERSION') version: string,
    // @Query('FORMAT') format: string,
    // @Query('tileMatrixSet') tileMatrixSet: string,
    // @Query('tileMatrix', new ParseIntPipe({ optional: true })) tileMatrix: number,
    // @Query('tileRow', new ParseIntPipe({ optional: true })) tileRow: number,
    // @Query('tileCol', new ParseIntPipe({ optional: true })) tileCol: number,
    @Req() req: Request,
    @Res() res: Response,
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
    // console.log('upperCaseQuery:', query);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const service = query['SERVICE'];
    const request = query['REQUEST'];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const version = query['VERSION'];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const format = query['FORMAT'];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const tileMatrixSet = query['TILEMATRIXSET'];
    const tileMatrix = parseInt(query['TILEMATRIX']);
    const tileRow = parseInt(query['TILEROW']);
    const tileCol = parseInt(query['TILECOL']);

    // console.log('service:', service);
    // console.log('request:', request);
    // console.log('version:', version);
    // console.log('format:', format);
    // console.log('TileMatrixSet:', tileMatrixSet);
    // console.log('TileMatrix:', tileMatrix);
    // console.log('TileRow:', tileRow);
    // console.log('TileCol:', tileCol);

    if (!request || request === 'GetCapabilities') {
      return this.GetCapabilities(mapId, req, res);
    } else if (request === 'GetTile') {
      return this.Get_Tile_XYZ(mapId, tileCol, tileRow, tileMatrix, res);
    } else {
      throw new Error(`REQUEST:${request} Not Implemented`);
    }
  }

  @Get(':mapId/tms')
  async Get_Tile(
    @Param('mapId')
    mapId: string,
    @Query('x', ParseIntPipe)
    x: number,
    @Query('y', ParseIntPipe)
    y: number,
    @Query('z', ParseIntPipe)
    z: number,
    @Res()
    res: Response,
  ) {
    this.Get_Tile_XYZ(mapId, x, y, z, res);
  }

  @Get(':mapId/tms/:z/:x/:y')
  async Get_Tile_XYZ(
    @Param('mapId') mapId: string,
    @Param('x', ParseIntPipe) x: number,
    @Param('y', ParseIntPipe) y: number,
    @Param('z', ParseIntPipe) z: number,
    @Res()
    res: Response,
  ) {
    const buffer = Buffer.from(await this.wmtsServiceClient.send('GetTile', { mapId, x, y, z }).toPromise());
    res.set('Content-Type', 'image/png').send(buffer);
  }
}

@Controller('api')
export class APIWMTSController {
  constructor(@Inject('SERVICE_WMTS') private readonly wmtsServiceClient: ClientProxy) {}

  @Post('add/wmts')
  addService(@Body() dto: { id: string; path: string }) {
    return this.wmtsServiceClient.send('addService', dto).toPromise();
  }

  @Post('delete/wmts')
  deleteService(@Body() dto: { service: string; id: string }) {
    return this.wmtsServiceClient.send('deleteService', dto).toPromise();
  }

  @Get('list/wmts')
  getListWMTS() {
    return this.wmtsServiceClient.send('getList', {}).toPromise();
  }
}
