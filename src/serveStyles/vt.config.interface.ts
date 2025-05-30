export interface IVtConfig {
  options: Options;
  styles: Styles;
  data: Data;
}

export interface Options {
  paths: Paths;
}

export interface Paths {
  root?: string;
  fonts?: string;
  styles?: string;
  mbtiles?: string;
  pmtiles?: string;
}

export interface Styles {
  [key: string]: Style;
}

export interface Style {
  style: string;
  tilejson: TileJSON;
}

export interface TileJSON {
  type: string;
  bounds: number[];
}

export interface Data {
  [key: string]: DataItem;
}

export interface DataItem {
  mbtiles: string;
}
