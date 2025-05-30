import { Injectable } from '@nestjs/common';
import { ConfigService, IItem, service_source_tag } from '../config.service';
import { MapObject } from './mapobject';
import handlebars from 'handlebars';
import fs from 'fs';
import path from 'path';
import assert from 'assert';

@Injectable()
export class WMTSService {
  public static _maps = new Map<string, MapObject>(); // 跨 module 访问时单例
  public maps = WMTSService._maps;
  private template: HandlebarsTemplateDelegate;
  constructor() {
    const templatePath = path.resolve(ConfigService.get_TEMPLATES_DIR(), 'wmts.tmpl');
    const __template = fs.readFileSync(templatePath).toLocaleString();
    this.template = handlebars.compile(__template);

    const wmts_config = ConfigService.getConfig().root.services[0].wmts[0].item;
    if (!wmts_config) return;
    for (const item of wmts_config) {
      console.log(`id:\t${item.$.id}`);
      console.log(`path:\t${item.$.path}`);
      if (false === 'type' in item.$) continue;
      this.maps.set(item.$.id, MapObject.load(item));
    }
  }

  async GetTile(mapId: string, x: number, y: number, z: number) {
    const map = this.maps.get(mapId);

    if (!map) {
      throw new Error('Map not found');
    }

    if (map.type === service_source_tag.proxy_tile) {
      console.log('gettile');
      return await map.proxyTile(x, y, z);
    } else {
      return await map.GetTile(x, y, z);
    }
  }

  async GetCapabilities(mapId: string, hostname: string) {
    const map = this.maps.get(mapId);

    if (!map) {
      throw new Error('Map not found');
    }

    const data = {};
    // data['baseUrl'] = 'http://localhost:3000/';
    // data['baseUrl'] = '/';
    data['baseUrl'] = hostname;
    data['id'] = mapId;
    data['name'] = mapId;

    return this.template(data);
  }
}
