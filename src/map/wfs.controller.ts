import { Controller, Get, Param, Query, Res, Req, Post, Body } from '@nestjs/common';
import { Response, Request } from 'express';
import { WFSService } from './wfs.service';
import { ConfigService, IItem } from '../config.service';
import assert from 'assert';
import { MapObject } from './mapobject';

@Controller('services/map')
export class WFSController {
  constructor(private readonly wfsService: WFSService) {}

  @Get(':mapId/wfs.xml')
  async GetCapabilities(@Param('mapId') mapId: string, @Res() req: Request, @Res() res: Response) {
    const protocol = req.protocol;
    const hostname = req.headers.host;
    const content = await this.wfsService.GetCapabilities(mapId, `${protocol}://${hostname}/`);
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
      const buffer = await this.wfsService.GetFeature(mapId, bbox, srsName, maxFeatures || count);
      return res.json(buffer);
    } else {
      throw new Error(`REQUEST:${request} Not Implemented`);
    }
  }
}

@Controller('api')
export class APIWFSController {
  constructor(private readonly wfsService: WFSService) {}

  @Post('add/wfs')
  addService(@Body() dto: { id: string; path: string }) {
    const { id, path } = dto;
    console.log(id, path);
    console.log(dto);

    {
      assert(false === Array.from(this.wfsService.maps.keys()).includes(id), `id ${id} 重复`);
      // const item: IItem = { $: { type: 'raster', id: id, path: path } };
      const item: IItem = { $: { ...dto } };
      const mapobject = MapObject.load_wfs(item);
      this.wfsService.maps.set(id, mapobject);
      ConfigService.getConfig().root.services[0].wfs[0].item.push(item);
      ConfigService.saveConfig();
    }
  }

  @Post('delete/wfs')
  deleteService(@Body() dto: { service: string; id: string }) {
    const { service, id } = dto;
    console.log(id, service);
    console.log(dto);

    {
      assert(Array.from(this.wfsService.maps.keys()).includes(id), `${service} id ${id} 不存在`);
      this.wfsService.maps.delete(id);
      const items = ConfigService.getConfig().root.services[0].wfs[0].item;
      const index = items.findIndex((item: IItem) => item.$.id === id);
      assert(index !== -1, `${service} id ${id} 不存在`);
      ConfigService.getConfig().root.services[0].wfs[0].item.splice(index, 1);
      ConfigService.saveConfig();
    }
  }

  @Get('list/wfs')
  getListWMS() {
    // return Array.from(this.wfsService.maps.keys());
    return ConfigService.getConfig().root.services[0].wfs[0].item || [];
  }
}
