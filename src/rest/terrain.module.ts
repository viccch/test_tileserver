import { Module, Controller, Post, Body, Get } from '@nestjs/common';
import { ConfigService, IItem } from '../config.service';
import assert from 'assert';

@Controller('api')
class APIController {
  @Post('add/terrain')
  addService(@Body() dto: { id: string; path: string }) {
    const { id, path } = dto;
    console.log(id, path);
    console.log(dto);

    {
      const item /*: IItem_terrain*/ = { $: { ...dto } };
      ConfigService.getConfig().root.services[0].terrain[0].item.push(item);
      ConfigService.saveConfig();
    }
  }

  @Post('delete/terrain')
  deleteService(@Body() dto: { service: string; id: string }) {
    const { service, id } = dto;
    console.log(id, service);
    console.log(dto);

    {
      const items = ConfigService.getConfig().root.services[0].terrain[0].item;
      const index = items.findIndex((item: IItem) => item.$.id === id);
      assert(index !== -1, `${service} id ${id} 不存在`);
      ConfigService.getConfig().root.services[0].terrain[0].item.splice(index, 1);
      ConfigService.saveConfig();
    }
  }

  @Get('list/terrain')
  getListTerrain() {
    // return Array.from(ConfigService.getConfig().root.services[0].terrain[0].item.keys());
    return ConfigService.getConfig().root.services[0].terrain[0].item || [];
  }
}

@Module({
  controllers: [APIController],
})
export class TerrainModule {}
