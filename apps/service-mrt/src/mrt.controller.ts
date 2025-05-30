import { Controller, Get, Param, ParseIntPipe, Req, Res, Post, Body } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { Response, Request } from 'express';
import { MrtService } from '../../../src/mrt/mrt.service';
import { ConfigService, IItem } from '../../../src/config.service';
import assert from 'assert';

@Controller('services/mrt')
export class MrtController {
  constructor(private readonly mrtService: MrtService) {}

  @MessagePattern('GetTileJson')
  async getTileJson(mapId: string) {
    return this.mrtService.getTileJson(mapId);
  }

  @MessagePattern('GetTile')
  async Get_Tile_XYZ(data: { mapId: string; x: number; y: number; z: number }) {
    const { mapId, x, y, z } = data;
    return this.mrtService.getTile(mapId, x, y, z);
  }
}

@Controller('api')
export class APIController {

  @MessagePattern('addService')
  addService(dto: { id: string; path: string }) {
    const { id, path } = dto;
    console.log(id, path);
    console.log(dto);

    {
      const item /*: IItem_mrt*/ = { $: { ...dto } };
      ConfigService.getConfig().root.services[0].mrt[0].item.push(item);
      ConfigService.saveConfig();
    }
  }

  @MessagePattern('deleteService')
  deleteService(dto: { service: string; id: string }) {
    const { service, id } = dto;
    console.log(id, service);
    console.log(dto);

    {
      const items = ConfigService.getConfig().root.services[0].mrt[0].item;
      const index = items.findIndex((item: IItem) => item.$.id === id);
      assert(index !== -1, `${service} id ${id} 不存在`);
      ConfigService.getConfig().root.services[0].mrt[0].item.splice(index, 1);
      ConfigService.saveConfig();
    }
  }

  @MessagePattern('getList')
  getList() {
    // return Array.from(ConfigService.getConfig().root.services[0].mrt[0].item.keys());
    return ConfigService.getConfig().root.services[0].mrt[0].item || [];
  }
}
