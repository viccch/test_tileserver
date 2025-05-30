import { Controller, Get, Param, Query, Res, ParseIntPipe, Req, Post, Body } from '@nestjs/common';
import { Response, Request } from 'express';
import { WMTSService } from './wmts.service';
import { MapObject } from './mapobject';
import { ConfigService, IItem } from '../config.service';
import assert from 'assert';

@Controller('services/map')
export class WMTSController {
  constructor(private readonly wmtsService: WMTSService) {}

  @Get(':mapId/wmts.xml')
  async GetCapabilities(@Param('mapId') mapId: string, @Req() req: Request, @Res() res: Response) {
    // return res.set('Content-Type', 'application/xml').send('<error>WMTS GetCapabilities Not Implemented</error>');
    // return '<error>WMTS GetCapabilities Not Implemented</error>';
    const protocol = req.protocol;
    const hostname = req.headers.host;
    const content = await this.wmtsService.GetCapabilities(mapId, `${protocol}://${hostname}/`);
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
    res.set('Content-Type', 'image/png').send(await this.wmtsService.GetTile(mapId, x, y, z));
  }
}

@Controller('api')
export class APIWMTSController {
  constructor(private readonly wmtsService: WMTSService) {}

  @Post('add/wmts')
  addService(@Body() dto: { id: string; path: string }) {
    const { id, path } = dto;
    console.log(id, path);
    console.log(dto);

    {
      assert(false === Array.from(this.wmtsService.maps.keys()).includes(id), `id ${id} 重复`);
      const item: IItem = { $: { type: 'raster', id: id, path: path } };
      const mapobject = MapObject.load(item);
      this.wmtsService.maps.set(id, mapobject);
      ConfigService.getConfig().root.services[0].wmts[0].item.push(item);
      ConfigService.saveConfig();
    }
  }

  @Post('delete/wmts')
  deleteService(@Body() dto: { service: string; id: string }) {
    const { service, id } = dto;
    console.log(id, service);
    console.log(dto);

    {
      assert(Array.from(this.wmtsService.maps.keys()).includes(id), `${service} id ${id} 不存在`);
      this.wmtsService.maps.delete(id);
      const items = ConfigService.getConfig().root.services[0].wmts[0].item;
      const index = items.findIndex((item: IItem) => item.$.id === id);
      console.log(index);
      assert(index !== -1, `${service} id ${id} 不存在`);
      ConfigService.getConfig().root.services[0].wmts[0].item.splice(index, 1);
      ConfigService.saveConfig();
    }
  }

  @Get('list/wmts')
  getListWMTS() {
    // return Array.from(this.wmtsService.maps.keys());
    return ConfigService.getConfig().root.services[0].wmts[0].item || [];
  }
}
