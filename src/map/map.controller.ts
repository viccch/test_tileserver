import { Body, Controller, Get, Post } from '@nestjs/common';
import { MapService } from './map.service';
import { WMSService } from './wms.service';
import { WMTSService } from './wmts.service';
import { WFSService } from './wfs.service';
import { ConfigService, IItem } from '../config.service';
import assert from 'assert';
import { MapObject } from './mapobject';

@Controller('services/map')
export class MapController {
  constructor(
    private readonly mapService: MapService,
    private readonly wmsService: WMSService,
    private readonly wmtsService: WMTSService,
    private readonly wfsService: WFSService,
  ) {}

  @Get()
  async getRoot() {
    return 'map service';
  }
}
