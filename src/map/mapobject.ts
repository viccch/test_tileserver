import { Injectable } from '@nestjs/common';
import path from 'path';
import {
  PIEMap,
  PIEDocument,
  PIESpatialReference,
  PIEMapImageExporter,
  PIEMapRasterLayer,
  PIEDataSource,
  PIEMapFeatureLayer,
  PIEVectorStyle,
  PIESimpleFeatureRenderer,
  PIETileStorage,
  PIEFeatureDataset,
  PIEDataset,
} from 'piemap-napi';
import { OGG, PIE } from 'piemap-napi/src';
import { ConfigService, IItem, service_source_tag } from '../config.service';
import assert from 'assert';
import sharp from 'sharp';
import { exit } from 'process';
import { featureSet_to_geojson } from './geojson';
// import fs from 'fs';

@Injectable()
export class MapObject {
  ref_map: PIEMap;
  type: service_source_tag | string;
  id: string;
  path: string;
  srs: string;
  cache: boolean;
  mapImageExporter?: PIEMapImageExporter = null; // 出图器
  tileStorage?: PIETileStorage = null; // 瓦片缓存
  pFeatureDataset?: PIEFeatureDataset = null;
  width?: number = 256;
  height?: number = 256;

  constructor() {}

  static load(item: IItem): MapObject {
    if (service_source_tag.map === item.$.type) {
      return MapObject.from_workspace(path.join(ConfigService.get_DATA_DIR(), item.$.path), item.$.id, 'true' === item.$.cache ? true : false);
    } else if (service_source_tag.raster === item.$.type) {
      return MapObject.from_tif(path.join(ConfigService.get_DATA_DIR(), item.$.path), item.$.id);
    } else if (service_source_tag.vector === item.$.type) {
      return MapObject.from_shp(path.join(ConfigService.get_DATA_DIR(), item.$.path), item.$.id);
    } else if (service_source_tag.proxy_tile === item.$.type) {
      return MapObject.from_proxy_tile(item.$.path, item.$.id);
      // } else if (wmts_source_type.wfs === item.type) {
      // return MapObject.from_wfs(path.join(ConfigService.get_DATA_DIR(), item.path), item.id);
    } else {
      throw new Error('未知的地图类型');
    }
  }

  private static from_workspace(workspace_path: string, map_name: string, cache: boolean = false) {
    const temp_obj = new MapObject();
    temp_obj.type = service_source_tag.map;
    temp_obj.id = map_name;
    temp_obj.path = workspace_path;
    const pie_document = new PIEDocument();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const bOpen = pie_document.Open(workspace_path);
    const map = new PIEMap();
    map.AttachDocument(pie_document);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const bOpenMapOk = map.Open(map_name);

    const pSpatialReference = map.GetSpatialReference();
    console.log('地图空间参考：' + pSpatialReference.GetName());
    const p3857 = PIESpatialReference.CreateWebMercator();
    map.SetSpatialReference(p3857);
    console.log('地图空间参考：' + map.GetSpatialReference().GetName());

    const mapImageExporter = new PIEMapImageExporter();
    mapImageExporter.Start(map, 256, 256);

    if (cache) {
      const tileStorage = PIETileStorage.CreateWebMercator();
      tileStorage.SetFileDirectory(path.resolve(path.dirname(workspace_path)));
      tileStorage.SetTileSize(256);
      temp_obj.tileStorage = tileStorage;
      temp_obj.cache = true;
    }

    temp_obj.mapImageExporter = mapImageExporter;
    temp_obj.ref_map = map;
    return temp_obj;
  }

  private static from_tif(tiff_path: string, map_name: string) {
    const temp_obj = new MapObject();
    temp_obj.type = service_source_tag.raster;
    temp_obj.id = map_name;
    temp_obj.path = tiff_path;
    const pie_document = new PIEDocument();
    const map = new PIEMap();
    map.AttachDocument(pie_document);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const bOpenMapOk = map.Open(map_name);

    const pDataSource = PIEDataSource.Open(tiff_path);
    if (!pDataSource.IsOpen()) {
      throw new Error('打开数据源失败');
    }

    const nDatasets = pDataSource.GetDatasetCount();
    assert(nDatasets > 0);
    const pRasterDataset = pDataSource.GetDatasetAt(0);
    assert(pRasterDataset);

    const pSpatialReference = map.GetSpatialReference();
    console.log('地图空间参考：' + pSpatialReference.GetName());
    const p3857 = PIESpatialReference.CreateWebMercator();
    map.SetSpatialReference(p3857);
    console.log('地图空间参考：' + map.GetSpatialReference().GetName());

    const pRasterLayer = new PIEMapRasterLayer();
    pRasterLayer.SetDataset(pRasterDataset);
    pRasterLayer.SetName(map_name);

    map.AddLayer(pRasterLayer, true, false);

    const mapImageExporter = new PIEMapImageExporter();
    mapImageExporter.Start(map, 256, 256);

    temp_obj.mapImageExporter = mapImageExporter;
    temp_obj.ref_map = map;
    return temp_obj;
  }

  private static from_shp(shp_path: string, map_name: string) {
    const temp_obj = new MapObject();
    temp_obj.type = service_source_tag.vector;
    temp_obj.id = map_name;
    temp_obj.path = shp_path;
    const pie_document = new PIEDocument();
    const map = new PIEMap();
    map.AttachDocument(pie_document);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const bOpenMapOk = map.Open(map_name);

    const pDataSource = PIEDataSource.Open(shp_path);
    if (!pDataSource.IsOpen()) {
      throw new Error('打开数据源失败');
    }

    const nDatasets = pDataSource.GetDatasetCount();
    assert(nDatasets > 0);
    const pRasterDataset = pDataSource.GetDatasetAt(0);
    assert(pRasterDataset);

    const pSpatialReference = map.GetSpatialReference();
    console.log('地图空间参考：' + pSpatialReference.GetName());
    const p3857 = PIESpatialReference.CreateWebMercator();
    map.SetSpatialReference(p3857);
    console.log('地图空间参考：' + map.GetSpatialReference().GetName());

    // 创建二维矢量图层
    const pFeatureLayer = new PIEMapFeatureLayer();

    pFeatureLayer.SetDataset(pRasterDataset);
    pFeatureLayer.SetName(map_name);

    const pVectorStyle = new PIEVectorStyle();

    const pFeatureRenderer = new PIESimpleFeatureRenderer();
    pFeatureRenderer.SetStyle(pVectorStyle, false);
    pFeatureLayer.SetRenderer(pFeatureRenderer);

    map.AddLayer(pFeatureLayer, true, false);

    const mapImageExporter = new PIEMapImageExporter();
    mapImageExporter.Start(map, 256, 256);

    temp_obj.mapImageExporter = mapImageExporter;
    temp_obj.ref_map = map;
    return temp_obj;
  }

  private static from_proxy_tile(url: string, map_name: string) {
    const temp_obj = new MapObject();
    temp_obj.type = service_source_tag.proxy_tile;
    temp_obj.id = map_name;
    temp_obj.path = url;
    return temp_obj;
  }

  static load_wfs(item: IItem): MapObject {
    const map_name = item.$.id;
    const layerName = item.$.layerName; //同时存在layerName和layerIndex时，优先使用layerName
    const layerIndex = parseInt(item.$.layerIndex || '0');

    let pDataSource: PIEDataSource;

    if (item.$.connection) {
      const connectionstr = item.$.connection;

      const con = new PIE.Connection();

      if (connectionstr.includes('PG:')) {
        // 使用正则表达式匹配键值对
        const keyValuePairs = connectionstr.replace(/^PG:"|"$|"/g, '').match(/(\w+)=([^ ]+)/g);

        // 将键值对转换为对象
        const config = {};
        keyValuePairs.forEach((pair) => {
          const [key, value] = pair.split('=');
          config[key] = value;
        });

        con.strType = 'PGDataSource';
        con.strServer = config['host'] || 'localhost';
        con.strUserName = config['user'] || 'postgres';
        con.strPassword = config['password'] || 'postgres';
        con.strDatabase = config['dbname'];
        con.nPort = parseInt(config['port'] || '5432');
      }
      pDataSource = PIEDataSource.OpenEx(con);
      console.log(con);
    } else {
      const file_path = path.join(ConfigService.get_DATA_DIR(), item.$.path);
      pDataSource = PIEDataSource.Open(file_path);
    }
    const file_path = item.$.path ? path.join(ConfigService.get_DATA_DIR(), item.$.path) : item.$.connection;

    const bOpen = pDataSource.IsOpen();
    if (!bOpen) {
      console.log(`打开数据源失败:${file_path}`);
      exit(-1);
    }

    const nDatasets = pDataSource.GetDatasetCount();
    // if (nDatasets <= 0) {
    //   console.log(`数据源为空:${file_path}`);
    //   exit(-1);
    // }
    console.log(nDatasets);
    for (let i = 0; i < nDatasets; i++) {
      const dataset = pDataSource.GetDatasetAt(i);
      const a = dataset.GetName();
      const b = dataset.GetTableName();
      console.log(a, b);
    }

    //获取数据集
    let pDataset: PIEDataset;
    if (layerName) {
      pDataset = pDataSource.GetDataset(layerName);
      assert(undefined != pDataset, `no such dataset (layerName = ${layerName}) in ${file_path}`);
    } else {
      const count = pDataSource.GetDatasetCount();
      assert(layerIndex < count, `no such dataset (layerIndex = ${layerIndex}) in ${file_path}`);
      pDataset = pDataSource.GetDatasetAt(layerIndex);
    }

    //获取数据集的空间参考
    // const p3857 = PIESpatialReference.CreateWebMercator();
    const pSpatialReference = pDataSource.GetSpatialReference();
    const strSpatialReferenceName = pSpatialReference.GetName();
    const epsg_code = pSpatialReference.GetEPSG();

    console.log(strSpatialReferenceName);
    console.log(epsg_code);

    /**@type  {PIEFeatureDataset} */
    // const pFeatureDataset = pDataset as PIEFeatureDataset;
    const pFeatureDataset = PIEFeatureDataset.StaticCast(pDataset);

    console.log(pFeatureDataset);
    console.log('type:');
    console.log(pFeatureDataset.GetType());
    console.log(pFeatureDataset.GetObjectCount());

    // pFeatureSet.Q
    // const p_result_featureset = pFeatureDataset.QueryByBounds([0, 0, 90, 90]);
    // var p_result_featureset = pFeatureDataset.QueryByBounds([-180, 90, 180, -90]);
    // console.log(p_result_featureset);

    const temp_obj = new MapObject();
    // temp_obj.type = wmts_source_type.proxy_tile;
    temp_obj.id = map_name;
    temp_obj.path = file_path;
    temp_obj.pFeatureDataset = pFeatureDataset;
    return temp_obj;
  }

  /** 设置地图输出的宽高  */
  set_width_height(width: number, height: number) {
    if (width < 0 || height < 0) throw new Error('width or height is invalid');
    if (width === this.width && height === this.height) return;

    this.width = width;
    this.height = height;
    this.mapImageExporter.Finish();
    this.mapImageExporter.Start(this.ref_map, width, height);
  }

  // async getTile_A(x: number, y: number, z: number) {
  //   const image = {};
  //   this.mapImageExporter.Output(z, y, x, image, 'png');
  //   const tileBuffer = Buffer.from(image[0],'binary');
  //   delete image[0];
  //   return tileBuffer;
  // }

  async GetTile(x: number, y: number, z: number): Promise<Buffer> {
    if (!this.cache) {
      return new Promise((resolve) => {
        const image = {};
        this.mapImageExporter.Output(z, y, x, image, 'png');
        const tileBuffer = Buffer.from(image[0], 'binary');
        delete image[0];
        resolve(tileBuffer);
      });
    } else {
      return new Promise((resolve) => {
        const image = {};
        if (this.tileStorage && this.tileStorage.IsTileExist(z, x, y)) {
          this.tileStorage.LoadImageData(z, x, y, image);
          console.log(`Using Cache: ID = ${this.id}, x = ${x}, y = ${y}, z = ${z}`);
        } else {
          this.mapImageExporter.Output(z, y, x, image, 'png');
          this.tileStorage.SaveImageData(z, x, y, image[0]);
          console.log(`++++++++++++++ Add Cache: ID = ${this.id}, x = ${x}, y = ${y}, z = ${z}`);
        }
        const tileBuffer = Buffer.from(image[0], 'binary');
        delete image[0];
        resolve(tileBuffer);
      });
    }
  }

  async proxyTile(x: number, y: number, z: number) {
    function xyzToQuadkey(x: number, y: number, z: number): string {
      let quadkey = 'a';
      for (let i = z; i > 0; i--) {
        let digit = 0;
        const mask = 1 << (i - 1);
        if ((x & mask) !== 0) {
          digit += 1;
        }
        if ((y & mask) !== 0) {
          digit += 2;
        }
        quadkey += digit.toString();
      }
      return quadkey;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    function quadkeyToXyz(quadkey: string): { x: number; y: number; z: number } {
      quadkey = quadkey.substring(1);
      let x = 0;
      let y = 0;
      const z = quadkey.length;
      for (let i = z; i > 0; i--) {
        const bit = z - i;
        const digit = parseInt(quadkey[bit], 10);
        if (digit & 1) {
          x += 1 << (i - 1);
        }
        if (digit & 2) {
          y += 1 << (i - 1);
        }
      }
      return { x, y, z };
    }

    let url = this.path;

    // "t{0-3}" is a special case, we need to replace it with a random number
    const regex = /\{(\d+)-(\d+)\}/;
    const match = this.path.match(regex);
    if (match) {
      const min = parseInt(match[1], 10);
      const max = parseInt(match[2], 10);
      const random = Math.floor(Math.random() * (max - min + 1) + min);
      url = url.replace(regex, random.toString());
    }
    if (this.path.includes('{x}') && this.path.includes('{y}') && this.path.includes('{z}')) {
      url = url.replace('{x}', x.toString()).replace('{y}', y.toString()).replace('{z}', z.toString());
    } else if (this.path.toUpperCase().includes('{TILECOL}') && this.path.toUpperCase().includes('{TILEROW}') && this.path.toUpperCase().includes('{TILEMATRIX}')) {
      url = url.replace('{TILECOL}', x.toString()).replace('{TILEROW}', y.toString()).replace('{TILEMATRIX}', z.toString());
    } else if (this.path.includes('{quadkey}')) {
      url = url.replace('{quadkey}', xyzToQuadkey(x, y, z));
    } else {
      throw new Error('Invalid URL');
    }
    console.log(url);
    return await fetch(url)
      .then((response) => response.arrayBuffer())
      .then((buffer) => Buffer.from(buffer));
  }

  async GetMap(bbox: string, width: number, height: number, format: string, srs: string) {
    console.log('getWMS:', this.id, bbox, width, height, format, srs);

    const box_rect = bbox.split(',').map((item) => parseFloat(item));
    const left = box_rect[0];
    const bottom = box_rect[1];
    const right = box_rect[2];
    const top = box_rect[3];
    // const bottom = box_rect[0];
    // const left = box_rect[1];
    // const top = box_rect[2];
    // const right = box_rect[3];

    const rect2d = [left, top, right, bottom];
    // const rect2d = new OGG.Rect(1,1,1,1);
    // console.log(rect2d);
    // console.log(format);
    // console.log(srs);
    // console.log(width);
    // console.log(height);
    // console.log(left, bottom, right, top);

    this.set_width_height(width, height);

    const Output = async (rect): Promise<Buffer> => {
      return new Promise((resolve) => {
        const image = {};
        const temp_mapImageExporter = this.mapImageExporter;
        this.mapImageExporter.Start(this.ref_map, width, height);
        this.ref_map.UpdateBounds();
        console.log('================================', width, height);
        // temp_mapImageExporter.Start(this.ref_map, width, height);
        temp_mapImageExporter.Output(rect, image, 'png');
        // this.mapImageExporter.Finish();
        const tileBuffer = Buffer.from(image[0], 'binary');
        // delete image[0];
        // console.log('rect:', rect);
        // fs.writeFileSync(`test_${new Date().toISOString().replace(/[:.]/g, '-')}.png`, tileBuffer);
        resolve(tileBuffer);
      });
    };

    const mercatorMinX = -20037508.3427892;
    const mercatorMaxX = 20037508.3427892;

    // 请求的地图跨 -180, 180 经线时 需要拼接两张图片
    if (left < mercatorMinX || right > mercatorMaxX) {
      const rect2d_l = [...rect2d]; // 左边
      const rect2d_r = [...rect2d]; // 右边
      if (left < mercatorMinX) {
        rect2d_r[0] += 2 * mercatorMaxX;
        rect2d_r[2] += 2 * mercatorMaxX;
      } else if (right > mercatorMaxX) {
        rect2d_l[0] += 2 * mercatorMinX;
        rect2d_l[2] += 2 * mercatorMinX;
      }

      // console.log('rect2d_l:', rect2d_l);
      // console.log('rect2d_r:', rect2d_r);

      const [image1, image2] = await Promise.all([Output(rect2d_l), Output(rect2d_r)]);

      const algo: number = 1;
      if (1 === algo) {
        // 策略1 ：简单处理，左边压着右边
        return await sharp(image1)
          .composite([{ input: image2, blend: 'over' }])
          .png()
          .toBuffer();
      } else if (2 === algo) {
        // 策略2 ：分割，组合，再压盖处理
        // 分割图像
        const left_scale = -(mercatorMaxX + rect2d_l[0]) / (rect2d_l[2] - rect2d_l[0]);
        // console.log('param_scale:', left_scale);
        const width_left = Math.floor(width * left_scale); // 确保宽度为整数
        const width_right = width - width_left;
        const image1Left = await sharp(image1).extract({ left: 0, top: 0, width: width_left, height }).toBuffer();
        const image1Right = await sharp(image1).extract({ left: width_left, top: 0, width: width_right, height }).toBuffer();
        const image2Left = await sharp(image2).extract({ left: 0, top: 0, width: width_left, height }).toBuffer();
        const image2Right = await sharp(image2).extract({ left: width_left, top: 0, width: width_right, height }).toBuffer();

        // 合并图像
        const bottomComposite = await sharp(image1Left)
          .extend({
            right: width,
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          })
          .composite([{ input: image2Right, left: width_left, top: 0 }])
          .png()
          .toBuffer();

        const topComposite = await sharp(image2Left)
          .extend({
            right: width,
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          })
          .composite([{ input: image1Right, left: width_left, top: 0 }])
          .png()
          .toBuffer();

        // 拼接最终图像
        return await sharp(topComposite)
          .composite([{ input: bottomComposite, blend: 'over' }])
          .png()
          .toBuffer();
      } else {
        throw new Error('error');
      }
    }
    return await Output(rect2d);
  }
  async GetFeature(bbox: string, srsname?: string, maxFeatures?: number) {
    if (!bbox) {
      const box_rect = this.pFeatureDataset.GetBounds();
      const pFeatureSet = this.pFeatureDataset.QueryByBounds(box_rect);
      const geojson = featureSet_to_geojson(pFeatureSet, maxFeatures);
      return geojson;
    }
    const box_rect = bbox.split(',').map((item) => parseFloat(item));
    // const bottom = box_rect[0];
    // const left = box_rect[1];
    // const top = box_rect[2];
    // const right = box_rect[3];
    const left = box_rect[0];
    const bottom = box_rect[1];
    const right = box_rect[2];
    const top = box_rect[3];
    const rect2d = [left, top, right, bottom];
    console.log('rect2d:', rect2d);
    console.log(left, top, right, bottom);

    const pFeatureSet = this.pFeatureDataset.QueryByBounds(rect2d);
    const geojson = featureSet_to_geojson(pFeatureSet, maxFeatures);
    return geojson;
  }
}
