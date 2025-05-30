import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '../../../src/config.service';
import { port_map } from '../../port_map';
import { WFSServiceModule } from './wfs.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(WFSServiceModule, {
    transport: Transport.TCP,
    options: {
      port: port_map['SERVICE_WFS'],
    },
  });
  await app.listen();
}

// console.log('+++++++++++++++++++++++++++++++++++++++++')
// console.log(ConfigService.port);
// console.log(port_map['SERVICE_WFS']);
ConfigService.port = port_map['SERVICE_WFS'];
// console.log(ConfigService.port);
// console.log('+++++++++++++++++++++++++++++++++++++++++')
bootstrap();
