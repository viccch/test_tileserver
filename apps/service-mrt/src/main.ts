import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '../../../src/config.service';
import { port_map } from '../../port_map';
import { MRTServiceModule } from './mrt.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(MRTServiceModule, {
    transport: Transport.TCP,
    options: {
      port: port_map['SERVICE_MRT'],
    },
  });
  await app.listen();
}

// console.log('+++++++++++++++++++++++++++++++++++++++++')
// console.log(ConfigService.port);
// console.log(port_map['SERVICE_MRT']);
ConfigService.port = port_map['SERVICE_MRT'];
// console.log(ConfigService.port);
// console.log('+++++++++++++++++++++++++++++++++++++++++')
bootstrap();
