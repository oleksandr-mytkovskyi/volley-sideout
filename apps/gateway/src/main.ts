import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

const port = Number(process.env.PORT ?? 4000);

const app = await NestFactory.create(AppModule);
await app.listen(port);

Logger.log(`gateway is listening on port ${port}`, 'Bootstrap');
