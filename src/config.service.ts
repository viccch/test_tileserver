// import { Injectable } from '@nestjs/common';
import fs from 'fs';
import path from 'path';
import xml2js from 'xml2js';

export enum service_source_tag {
  map = 'map',
  vector = 'vector',
  raster = 'raster',
  proxy_tile = 'proxy-tile',
  wfs = 'wfs',
}

export interface IItem {
  $: {
    type?: service_source_tag | string;
    id?: string;
    path?: string;
    connection?: string;
    srs?: string;
    cache?: string;
    layerName?: string;
    layerIndex?: string;
  };
}

export interface IConfig {
  root: {
    services: {
      wmts: {
        item: IItem[];
      }[];
      wms: {
        item: IItem[];
      }[];
      wfs: {
        item: IItem[];
      }[];
      mrt: {
        item: IItem[];
      }[];
      terrain: {
        item: IItem[];
      }[];
      model: {
        item: IItem[];
      }[];
      // mbtiles:;
      // pmtiles: ;
      // rest:
    }[];
    // settings: {
    //   // 根据需要添加属性
    // };
  };
}

export interface IItem_terrain extends IItem {
  $: {
    id: string;
    type: string | 'terrain-rgb';
  };
}

export interface IItem_model extends IItem {
  $: {
    id: string;
    type?: string;
  };
}

// @Injectable()
export class ConfigService {
  // pmtiles: ;
  // rest:

  private static config: IConfig; // 配置文件
  private static data_dir: string; // 数据目录
  private static public_dir: string; // public目录
  static port: number; // 端口

  // constructor() {}

  static initialize() {
    ConfigService.data_dir = path.resolve(process.env.DATA_DIR || 'data_dir');
    ConfigService.public_dir = path.resolve(process.env.PUBLIC_DIR || 'public'); // public目录
    ConfigService.port = parseInt(process.env.PORT || '3000');
    // console.log(ConfigService.data_dir);
    // console.log(ConfigService.port);
    ConfigService.loadConfig();
  }

  // 获取配置文件路径
  private static get_CONFIG_PATH() {
    return path.resolve(path.join(ConfigService.get_DATA_DIR(), 'config.xml'));
  }

  // 读取配置文件
  private static async loadConfig() {
    const xmlData = fs.readFileSync(ConfigService.get_CONFIG_PATH(), 'utf-8');
    ConfigService.config = await xml2js.parseStringPromise(xmlData);
  }

  // TODO：解决 XML 读写器会丢掉文件里注释的问题！
  // 写入配置文件
  // 保存配置文件到磁盘
  static async saveConfig() {
    try {
      const builder = new xml2js.Builder();
      const xml = builder.buildObject(ConfigService.config);
      fs.writeFileSync(ConfigService.get_CONFIG_PATH(), xml);
      return true;
    } catch (error) {
      console.error('Error writing config.xml:', error);
      return false;
    }
  }

  // // 添加 WMTS 服务
  // async addWMTS(type: string | wmts_source_type, id: string, path: string, srs: string) {
  //   try {
  //     const wmts_config = ConfigService.config.root.services[0].wmts[0].item;
  //     const arr_id = wmts_config.map((item) => item.$.id);
  //     if (arr_id.includes(id)) {
  //       throw new Error(`ID: ${id} already exists`);
  //     }
  //     wmts_config.push({
  //       $: {
  //         type: type,
  //         id: id,
  //         path: path,
  //         srs: srs,
  //       },
  //     });
  //     ConfigService.saveConfig();
  //   } catch (error) {
  //     console.error('Error adding WMTS:', error);
  //     return false;
  //   }
  //   return true;
  // }

  // 获取配置文件（对象）
  static getConfig() {
    console.log(ConfigService.config);
    return ConfigService.config;
  }

  // 获取数据目录
  static get_DATA_DIR() {
    return ConfigService.data_dir;
  }

  static get_PUBLIC_DIR() {
    return ConfigService.public_dir;
  }

  // 获取资源目录
  static get_RESOURCES_DIR() {
    return path.join(ConfigService.public_dir, 'resources');
  }

  // 获取模板目录
  static get_TEMPLATES_DIR() {
    return path.join(ConfigService.public_dir, 'templates');
  }

  // 获取 REST 数据目录
  static get_REST_DATA_DIR() {
    return path.join(ConfigService.data_dir, 'REST');
  }

  // 获取当前端口号
  static get_PORT() {
    return ConfigService.port;
  }

  static get_VTS_DIR() {
    return path.join(ConfigService.data_dir, 'VTS');
  }
}

ConfigService.initialize();
