import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import assert from 'assert';
import { WFSService } from '../../../src/map/wfs.service';
import { MapObject } from '../../../src/map/mapobject';
import { ConfigService, IItem } from '../../../src/config.service';

@Controller('service/map')
export class WFSController {
  constructor(private readonly wfsService: WFSService) {}

  @MessagePattern('GetFeature')
  async GetFeature(data: { mapId: string; bbox: string; srsname: string; maxFeatures?: number }) {
    const { mapId, bbox, srsname, maxFeatures } = data;
    return this.wfsService.GetFeature(mapId, bbox, srsname, maxFeatures);
  }

  @MessagePattern('GetCapabilities')
  async GetCapabilities(data: { mapId: string; hostname: string }) {
    const { mapId, hostname } = data;
    return this.wfsService.GetCapabilities(mapId, hostname);
  }
}

@Controller('api')
export class APIWFSController {
  constructor(private readonly wfsService: WFSService) {}

  @MessagePattern('addService')
  addService(dto: { id: string; path: string }) {
    const { id, path } = dto;
    console.log(id, path);
    console.log(dto);

    {
      assert(false === Array.from(this.wfsService.maps.keys()).includes(id), `id ${id} 重复`);
      const item: IItem = { $: { type: 'raster', id: id, path: path } };
      const mapobject = MapObject.load(item);
      this.wfsService.maps.set(id, mapobject);
      ConfigService.getConfig().root.services[0].wfs[0].item.push(item);
      ConfigService.saveConfig();
    }
  }

  @MessagePattern('deleteService')
  deleteService(dto: { service: string; id: string }) {
    const { service, id } = dto;
    console.log(id, service);
    console.log(dto);

    {
      assert(Array.from(this.wfsService.maps.keys()).includes(id), `${service} id ${id} 不存在`);
      this.wfsService.maps.delete(id);
      const items = ConfigService.getConfig().root.services[0].wfs[0].item;
      const index = items.findIndex((item: IItem) => item.$.id === id);
      console.log(index);
      assert(index !== -1, `${service} id ${id} 不存在`);
      ConfigService.getConfig().root.services[0].wfs[0].item.splice(index, 1);
      ConfigService.saveConfig();
    }
  }

  @MessagePattern('getList')
  getList() {
    return ConfigService.getConfig().root.services[0].wfs[0].item || [];
  }
}
