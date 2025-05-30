import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '../../../src/config.service';
import { port_map } from '../../port_map';
import { WMTSServiceModule } from './wmts.module';


async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(WMTSServiceModule, {
    transport: Transport.TCP,
    options: {
      port: port_map['SERVICE_WMTS'],
    },
  });
  await app.listen();
}

// console.log('+++++++++++++++++++++++++++++++++++++++++')
// console.log(ConfigService.port);
// console.log(port_map['SERVICE_WMTS']);
ConfigService.port = port_map['SERVICE_WMTS'];
// console.log(ConfigService.port);
// console.log('+++++++++++++++++++++++++++++++++++++++++')
bootstrap();
