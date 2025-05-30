import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '../../../src/config.service';
import { port_map } from '../../port_map';
import { WMSServiceModule } from './wms.module';


async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(WMSServiceModule, {
    transport: Transport.TCP,
    options: {
      port: port_map['SERVICE_WMS'],
    },
  });
  await app.listen();
}

// console.log('+++++++++++++++++++++++++++++++++++++++++')
// console.log(ConfigService.port);
// console.log(port_map['SERVICE_WMS']);
ConfigService.port = port_map['SERVICE_WMS'];
// console.log(ConfigService.port);
// console.log('+++++++++++++++++++++++++++++++++++++++++')
bootstrap();
