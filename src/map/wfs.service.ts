import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config.service';
import { MapObject } from './mapobject';
import handlebars from 'handlebars';
import fs from 'fs';
import path from 'path';

@Injectable()
export class WFSService {
  private static _maps = new Map<string, MapObject>(); // 跨 module 访问时单例
  public maps = WFSService._maps;
  private template: HandlebarsTemplateDelegate;
  constructor() {
    const templatePath = path.resolve(ConfigService.get_TEMPLATES_DIR(), 'wfs.tmpl');
    const __template = fs.readFileSync(templatePath).toLocaleString();
    this.template = handlebars.compile(__template);

    const wfs_config = ConfigService.getConfig().root.services[0].wfs[0].item;
    if (!wfs_config) return;

    for (const item of wfs_config) {
      console.log(`id:\t${item.$.id}`);
      console.log(`path:\t${item.$.path}`);
      // if (false === 'type' in item.$) continue;
      this.maps.set(item.$.id, MapObject.load_wfs(item));
    }
  }

  async GetFeature(mapId: string, bbox: string, srsname: string, maxFeatures?: number) {
    const map = this.maps.get(mapId);

    if (!map) {
      throw new Error('Map not found');
    }
    return await map.GetFeature(bbox, srsname, maxFeatures);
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
