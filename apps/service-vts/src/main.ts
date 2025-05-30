import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '../../../src/config.service';
import { port_map } from '../../port_map';
import { VTSServiceModule } from './vts.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(VTSServiceModule, {
    transport: Transport.TCP,
    options: {
      port: port_map['SERVICE_VTS'],
    },
  });
  await app.listen();
  // const app = await NestFactory.create(VTSServiceModule);
  // await app.listen(3006);
}

// console.log('+++++++++++++++++++++++++++++++++++++++++')
// console.log(ConfigService.port);
// console.log(port_map['SERVICE_VTS']);
ConfigService.port = port_map['SERVICE_VTS'];
console.log(ConfigService.port);
// console.log('+++++++++++++++++++++++++++++++++++++++++')
bootstrap();
