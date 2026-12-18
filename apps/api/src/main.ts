import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });
  // API payload limits are enforced again per contract (Blueprint 256 KiB, session 1 MiB).
  app.useBodyParser('json', { limit: '1100kb' });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Lab API')
    .setDescription('API thực hành Next.js + NestJS; cafe được giữ riêng trong /sample')
    .setVersion('1.0')
    .addCookieAuth('lab_session')
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument);

  await app.listen(process.env.PORT ?? 20482);
}
await bootstrap();
