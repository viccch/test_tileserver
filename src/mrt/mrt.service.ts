import { Injectable } from '@nestjs/common';
// import * as path from 'path';
// import * as fs from 'fs';
import { ConfigService } from '../config.service';
import { MrtServer } from 'piemap-napi/mrtserver';
import path from 'path';

@Injectable()
export class MrtService {
  private static _maps = new Map<string, MrtServer>();
  public maps = MrtService._maps;
  constructor() {
    console.log('-----------------------------------------------------');
    console.log('MrtService constructor');

    const mrt_config = ConfigService.getConfig().root.services[0].mrt[0].item;
    if (!mrt_config) return;

    for (const item of mrt_config) {
      console.log(item.$.id);
      console.log(item.$.path);

      const tileset_id = item.$.id;
      const recipe_location = path.resolve(ConfigService.get_DATA_DIR(), item.$.path);
      const root_dir = path.resolve(path.dirname(recipe_location));
      const hostaddress = '{{host}}';

      const mrtServer = new MrtServer(false);
      mrtServer.InitMrtServer(recipe_location, root_dir, tileset_id, hostaddress);

      this.maps.set(tileset_id, mrtServer);
    }

    // const mrtServer = new MrtServer(false);

    // const recipe_location = 'C:\\d\\PIE-Earth\\jni\\Tools\\WeatherTools\\MrtServer\\gfs-temperature.json';
    // const root_dir = '../../data_dir';
    // const tileset_id = 'gfs-temperature';
    // const hostaddress = 'http://localhost:3000';

    // mrtServer.InitMrtServer(recipe_location, root_dir, tileset_id, hostaddress);
    // this.maps.set(tileset_id, mrtServer);
  }

  async getTileJson(tileset_id: string) {
    const mrtServer = this.maps.get(tileset_id);
    const jsonobj = {};
    mrtServer.GetTileJson(jsonobj);
    const json = Buffer.from(jsonobj[0]);
    return json.toString();
  }

  async getTile(tileset_id: string, x: number, y: number, z: number) {
    const mrtServer = this.maps.get(tileset_id);
    const imageobj = {};
    mrtServer.GetMrt(z, y, x, imageobj);
    const buffer = Buffer.from(imageobj[0]);
    return buffer;
  }
}

