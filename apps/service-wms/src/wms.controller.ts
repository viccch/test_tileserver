import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import assert from 'assert';
import { WMSService } from '../../../src/map/wms.service';
import { MapObject } from '../../../src/map/mapobject';
import { ConfigService, IItem } from '../../../src/config.service';

@Controller('service/map')
export class WMSController {
  constructor(private readonly wmsService: WMSService) {}

  @MessagePattern('GetMap')
  async GetMap(data: { mapId: string; bbox: string; width: number; height: number; format: string; srs: string }) {
    const { mapId, bbox, width, height, format, srs } = data;
    const buffer = await this.wmsService.GetMap(mapId, bbox, width, height, format, srs);
    return buffer;
  }

  @MessagePattern('GetCapabilities')
  async GetCapabilities(data: { mapId: string; hostname: string }) {
    const { mapId, hostname } = data;
    return await this.wmsService.GetCapabilities(mapId, hostname);
  }
}

@Controller('api')
export class APIWMSController {
  constructor(private readonly wmsService: WMSService) {}

  @MessagePattern('addService')
  addService(dto: { id: string; path: string }) {
    const { id, path } = dto;
    console.log(id, path);
    console.log(dto);

    {
      assert(false === Array.from(this.wmsService.maps.keys()).includes(id), `id ${id} 重复`);
      const item: IItem = { $: { type: 'raster', id: id, path: path } };
      const mapobject = MapObject.load(item);
      this.wmsService.maps.set(id, mapobject);
      ConfigService.getConfig().root.services[0].wms[0].item.push(item);
      ConfigService.saveConfig();
    }
  }

  @MessagePattern('deleteService')
  deleteService(dto: { service: string; id: string }) {
    const { service, id } = dto;
    console.log(id, service);
    console.log(dto);

    {
      assert(Array.from(this.wmsService.maps.keys()).includes(id), `${service} id ${id} 不存在`);
      this.wmsService.maps.delete(id);
      const items = ConfigService.getConfig().root.services[0].wms[0].item;
      const index = items.findIndex((item: IItem) => item.$.id === id);
      console.log(index);
      assert(index !== -1, `${service} id ${id} 不存在`);
      ConfigService.getConfig().root.services[0].wms[0].item.splice(index, 1);
      ConfigService.saveConfig();
    }
  }

  @MessagePattern('getList')
  getList() {
    return ConfigService.getConfig().root.services[0].wms[0].item || [];
  }
}
