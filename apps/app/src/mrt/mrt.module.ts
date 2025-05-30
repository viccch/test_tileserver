import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { port_map } from '../../../port_map';

import { APIController } from './mrt.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'SERVICE_MRT',
        transport: Transport.TCP,
        options: {
          port: port_map['SERVICE_MRT'],
        },
      },
    ]),
  ],
  controllers: [APIController],
})
export class MRTModule {}
