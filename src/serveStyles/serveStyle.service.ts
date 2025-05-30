import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from '../config.service';
import { IVtConfig } from './vt.config.interface';

interface Iopts {
  public_dir: string;
  configPath: string;
  config: IVtConfig;
  publicUrl?: string;
}

@Injectable()
export class ServeStyleService {
  private opts: Iopts;

  constructor() {
    this.opts = {
      public_dir: ConfigService.get_PUBLIC_DIR(),
      configPath: path.join(ConfigService.get_VTS_DIR(), 'config.json'),
      config: JSON.parse(fs.readFileSync(path.join(ConfigService.get_VTS_DIR(), 'config.json'), { encoding: 'utf-8', flag: 'r' })),
      publicUrl: null,
    };
  }

  getOptions(): Iopts {
    return this.opts;
  }

  getStyles(): string[] {
    return Object.keys(this.opts.config.styles);
  }

  getData(): string[] {
    return Object.keys(this.opts.config.data);
  }
}
