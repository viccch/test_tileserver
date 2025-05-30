import { Controller, Get, Param, Query, Req, Res, Post, Body } from '@nestjs/common';
import { Response, Request } from 'express';
import { WMSService } from './wms.service';
import { MapObject } from './mapobject';
import { ConfigService, IItem } from '../config.service';
import assert from 'assert';

@Controller('services/map')
export class WMSController {
  constructor(private readonly wmsService: WMSService) {}

  @Get(':mapId/wms.xml')
  async GetCapabilities(@Param('mapId') mapId: string, @Req() req: Request, @Res() res: Response) {
    const protocol = req.protocol;
    const hostname = req.headers.host;
    // console.log(host);
    const content = await this.wmsService.GetCapabilities(mapId, `${protocol}://${hostname}/`);
    // console.log(content);
    return res.set('Content-Type', 'text/xml').send(content);
  }

  //WMS
  @Get(':mapId/wms')
  async Get_WMS_Entrance(
    @Param('mapId')
    mapId: string,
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
      const buffer = await this.wmsService.GetMap(mapId, bbox, width, height, format, srs);
      console.log(buffer);
      return res.set('Content-Type', 'image/png').send(buffer);
    } else {
      throw new Error(`REQUEST:${request} Not Implemented`);
    }
  }
}

@Controller('api')
export class APIWMSController {
  constructor(private readonly wmsService: WMSService) {}

  @Post('add/wms')
  addService(@Body() dto: { id: string; path: string }) {
    const { id, path } = dto;
    console.log(id, path);
    console.log(dto);

    {
      assert(false === Array.from(this.wmsService.maps.keys()).includes(id), `id ${id} 重复`);
      const item: IItem = { $: { type: 'raster', id: id, path: path } };
      const mapobject = MapObject.load(item);
      this.wmsService.maps.set(id, mapobject);
      ConfigService.getConfig().root.services[0].wmts[0].item.push(item);
      ConfigService.saveConfig();
    }
  }

  @Post('delete/wms')
  deleteService(@Body() dto: { service: string; id: string }) {
    const { service, id } = dto;
    console.log(id, service);
    console.log(dto);

    {
      assert(Array.from(this.wmsService.maps.keys()).includes(id), `${service} id ${id} 不存在`);
      this.wmsService.maps.delete(id);
      const items = ConfigService.getConfig().root.services[0].wms[0].item;
      const index = items.findIndex((item: IItem) => item.$.id === id);
      assert(index !== -1, `${service} id ${id} 不存在`);
      ConfigService.getConfig().root.services[0].wms[0].item.splice(index, 1);
      ConfigService.saveConfig();
    }
  }

  @Get('list/wms')
  getListWMS() {
    // return Array.from(this.wmsService.maps.keys());
    return ConfigService.getConfig().root.services[0].wms[0].item || [];
  }
}
