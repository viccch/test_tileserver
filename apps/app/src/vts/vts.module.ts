import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { port_map } from '../../../port_map';

import { APIController, VTSController } from './vts.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'SERVICE_VTS',
        transport: Transport.TCP,
        options: {
          port: port_map['SERVICE_VTS'],
        },
      },
    ]),
  ],
  controllers: [APIController, VTSController],
})
export class VTSModule {}
