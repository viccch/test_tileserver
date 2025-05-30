import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { APIWMTSController, WMTSController } from './wmts.controller';
import { APIWMSController, WMSController } from './wms.controller';
import { APIWFSController, WFSController } from './wfs.controller';

// import { ConfigService } from '../../../../src/config.service';
import { port_map } from '../../../port_map';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'SERVICE_WMTS',
        transport: Transport.TCP,
        options: {
          port: port_map['SERVICE_WMTS'],
        },
      },
    ]),
    ClientsModule.register([
      {
        name: 'SERVICE_WMS',
        transport: Transport.TCP,
        options: {
          port: port_map['SERVICE_WMS'],
        },
      },
    ]),
    ClientsModule.register([
      {
        name: 'SERVICE_WFS',
        transport: Transport.TCP,
        options: {
          port: port_map['SERVICE_WFS'],
        },
      },
    ]),
  ],
  controllers: [
    WMTSController,
    APIWMTSController,
    WMSController,
    APIWMSController,
    WFSController,
    APIWFSController,
  ],
})
export class MapModule {}
