import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';

@Controller('api')
export class AppController {
  @Get('status')
  async getServerStatus(): Promise<string> {
    return await this.appService.getServerStatus();
  }

  constructor(private readonly appService: AppService) {}

  @Get()
  getRoot() {
    return 'map service';
  }

  // @Get('listWMS')
  // getListWMS() {
  //   // return Array.from(this.wmsService.maps.keys());
  //   return ConfigService.getConfig().root.services[0].wms[0].item || [];
  // }

  // @Get('listWMTS')
  // getListWMTS() {
  //   // return Array.from(this.wmtsService.maps.keys());
  //   return ConfigService.getConfig().root.services[0].wmts[0].item || [];
  // }

  // @Get('listWFS')
  // getListWFS() {
  //   // return Array.from(this.wfsService.maps.keys());
  //   return ConfigService.getConfig().root.services[0].wfs[0].item || [];
  // }

  // @Get('listVTS')
  // getListVTS() {
  //   return { data: this.vtsService.getData(), styles: this.vtsService.getStyles() };
  // }

  // @Get('listMRT')
  // getListMRT() {
  //   // return Array.from(this.mrtService.maps.keys());
  //   return ConfigService.getConfig().root.services[0].mrt[0].item || [];
  // }

  // @Get('listModel')
  // getListModel() {
  //   // return Array.from(ConfigService.getConfig().root.services[0].model[0].item.keys());
  //   return ConfigService.getConfig().root.services[0].model[0].item || [];
  // }

  // @Get('listTerrain')
  // getListTerrain() {
  //   // return Array.from(ConfigService.getConfig().root.services[0].terrain[0].item.keys());
  //   return ConfigService.getConfig().root.services[0].terrain[0].item || [];
  // }

  // @Post('AddService')
  // addService(@Body() dto: { service: string; id: string; path: string }) {
  //   const { service, id, path } = dto;
  //   console.log(id, path);
  //   console.log(dto);

  //   switch (service) {
  //     case 'wmts':
  //       {
  //         assert(false === Array.from(this.wmtsService.maps.keys()).includes(id), `id ${id} 重复`);
  //         const item: IItem = { $: { type: 'raster', id: id, path: path } };
  //         const mapobject = MapObject.load(item);
  //         this.wmtsService.maps.set(id, mapobject);
  //         ConfigService.getConfig().root.services[0].wmts[0].item.push(item);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //     case 'wms':
  //       {
  //         assert(false === Array.from(this.wmsService.maps.keys()).includes(id), `id ${id} 重复`);
  //         const item: IItem = { $: { type: 'raster', id: id, path: path } };
  //         const mapobject = MapObject.load(item);
  //         this.wmsService.maps.set(id, mapobject);
  //         ConfigService.getConfig().root.services[0].wms[0].item.push(item);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //     case 'wfs':
  //       {
  //         assert(false === Array.from(this.wfsService.maps.keys()).includes(id), `id ${id} 重复`);
  //         // const item: IItem = { $: { type: 'raster', id: id, path: path } };
  //         const item: IItem = { $: { ...dto } };
  //         const mapobject = MapObject.load_wfs(item);
  //         this.wfsService.maps.set(id, mapobject);
  //         ConfigService.getConfig().root.services[0].wfs[0].item.push(item);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //     case 'terrain':
  //       {
  //         const item /*: IItem_terrain*/ = { $: { ...dto } };
  //         ConfigService.getConfig().root.services[0].terrain[0].item.push(item);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //     case 'model':
  //       {
  //         const item /*: IItem_model*/ = { $: { ...dto } };
  //         ConfigService.getConfig().root.services[0].model[0].item.push(item);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //   }
  // }

  // @Post('DeleteService')
  // async DeleteService(@Body() dto: { service: string; id: string }) {
  //   const { service, id } = dto;

  //   switch (service) {
  //     case 'wmts':
  //       {
  //         assert(Array.from(this.wmtsService.maps.keys()).includes(id), `${service} id ${id} 不存在`);
  //         this.wmtsService.maps.delete(id);
  //         const items = ConfigService.getConfig().root.services[0].wmts[0].item;
  //         const index = items.findIndex((item: IItem) => item.$.id === id);
  //         console.log(index);
  //         assert(index !== -1, `${service} id ${id} 不存在`);
  //         ConfigService.getConfig().root.services[0].wmts[0].item.splice(index, 1);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //     case 'wms':
  //       {
  //         assert(Array.from(this.wmsService.maps.keys()).includes(id), `${service} id ${id} 不存在`);
  //         this.wmsService.maps.delete(id);
  //         const items = ConfigService.getConfig().root.services[0].wms[0].item;
  //         const index = items.findIndex((item: IItem) => item.$.id === id);
  //         assert(index !== -1, `${service} id ${id} 不存在`);
  //         ConfigService.getConfig().root.services[0].wms[0].item.splice(index, 1);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //     case 'wfs':
  //       {
  //         assert(Array.from(this.wfsService.maps.keys()).includes(id), `${service} id ${id} 不存在`);
  //         this.wfsService.maps.delete(id);
  //         const items = ConfigService.getConfig().root.services[0].wfs[0].item;
  //         const index = items.findIndex((item: IItem) => item.$.id === id);
  //         assert(index !== -1, `${service} id ${id} 不存在`);
  //         ConfigService.getConfig().root.services[0].wfs[0].item.splice(index, 1);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //     case 'mrt':
  //       {
  //         assert(Array.from(this.mrtService.maps.keys()).includes(id), `${service} id ${id} 不存在`);
  //         this.mrtService.maps.delete(id);
  //         const items = ConfigService.getConfig().root.services[0].mrt[0].item;
  //         const index = items.findIndex((item: IItem) => item.$.id === id);
  //         assert(index !== -1, `${service} id ${id} 不存在`);
  //         ConfigService.getConfig().root.services[0].mrt[0].item.splice(index, 1);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //     case 'terrain':
  //       {
  //         const items = ConfigService.getConfig().root.services[0].terrain[0].item;
  //         const index = items.findIndex((item: IItem) => item.$.id === id);
  //         assert(index !== -1, `${service} id ${id} 不存在`);
  //         ConfigService.getConfig().root.services[0].terrain[0].item.splice(index, 1);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //     case 'model':
  //       {
  //         const items = ConfigService.getConfig().root.services[0].model[0].item;
  //         const index = items.findIndex((item: IItem) => item.$.id === id);
  //         assert(index !== -1, `${service} id ${id} 不存在`);
  //         ConfigService.getConfig().root.services[0].model[0].item.splice(index, 1);
  //         ConfigService.saveConfig();
  //       }
  //       break;
  //   }
  // }
}
