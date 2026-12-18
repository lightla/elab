import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    // OpenAPI export builds the Nest module graph but never executes data operations.
    if (process.env.OPENAPI_EXPORT === '1' && process.env.NODE_ENV !== 'production') return;
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
