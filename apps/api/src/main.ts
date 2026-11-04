import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import 'reflect-metadata';
import { AppModule } from './app.module.js';
import { configureApp } from './common/http.js';
const app = await NestFactory.create(AppModule, { bodyParser: true });
const config = app.get(ConfigService);
configureApp(app, config.getOrThrow<string>('CLIENT_URL'));
await app.listen(config.getOrThrow<number>('PORT'));
