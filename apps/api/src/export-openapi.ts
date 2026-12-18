import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AppModule } from './app.module.js';

// Xuất schema từ chính controller/DTO, không cần server dev hay PostgreSQL đang chạy.
process.env.OPENAPI_EXPORT = '1';
const app = await NestFactory.create(AppModule, { logger: false });
const config = new DocumentBuilder().setTitle('Lab API').setVersion('1.0').addCookieAuth('lab_session').build();
writeFileSync(resolve('../../docs/openapi.json'), JSON.stringify(SwaggerModule.createDocument(app, config), null, 2));
await app.close();
