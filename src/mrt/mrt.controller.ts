import { Controller, Get, Param, ParseIntPipe, Req, Res, Post, Body } from '@nestjs/common';
import { Response, Request } from 'express';
import { MrtService } from './mrt.service';
import { ConfigService, IItem } from '../config.service';
import assert from 'assert';

@Controller('services/mrt')
export class MrtController {
  constructor(private readonly mrtService: MrtService) {}

  @Get(':mapId/tile.json')
  async getTileJson(@Param('mapId') mapId: string, @Req() req: Request, @Res() res: Response) {
    const jsonstr = await this.mrtService.getTileJson(mapId);
    console.log(req);
    const host = req.headers.host;
    const protocol = req.protocol;
    const r_jsonstr = jsonstr.replace(/{{host}}/g, `${protocol}://${host}/mrt`);
    res.setHeader('Content-Type', 'application/json').send(r_jsonstr);
  }

  @Get(':mapId/:z/:x/:y.mrt')
  async Get_Tile_XYZ(@Param('mapId') mapId: string, @Param('x', ParseIntPipe) x: number, @Param('y', ParseIntPipe) y: number, @Param('z', ParseIntPipe) z: number, @Res() res: Response) {
    const buffer = await this.mrtService.getTile(mapId, x, y, z);
    res.setHeader('Content-Type', 'application/octet-stream').send(buffer);
  }
}

@Controller('api')
export class APIController {
  constructor(private readonly mrtService: MrtService) {}

  @Post('add/mrt')
  addService(@Body() dto: { id: string; path: string }) {
    const { id, path } = dto;
    console.log(id, path);
    console.log(dto);

    // TODO:
    {
      const item /*: IItem_mrt*/ = { $: { ...dto } };
      ConfigService.getConfig().root.services[0].mrt[0].item.push(item);
      ConfigService.saveConfig();
    }
  }

  @Post('delete/mrt')
  deleteService(@Body() dto: { service: string; id: string }) {
    const { service, id } = dto;
    console.log(id, service);
    console.log(dto);

    {
      assert(Array.from(this.mrtService.maps.keys()).includes(id), `${service} id ${id} 不存在`);
      this.mrtService.maps.delete(id);
      const items = ConfigService.getConfig().root.services[0].mrt[0].item;
      const index = items.findIndex((item: IItem) => item.$.id === id);
      assert(index !== -1, `${service} id ${id} 不存在`);
      ConfigService.getConfig().root.services[0].mrt[0].item.splice(index, 1);
      ConfigService.saveConfig();
    }
  }

  @Get('list/mrt')
  getListMRT() {
    // return Array.from(this.mrtService.maps.keys());
    return ConfigService.getConfig().root.services[0].mrt[0].item || [];
  }
}
