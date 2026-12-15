import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { SampleModule } from './sample/sample.module.js';
import { LabModule } from './lab/lab.module.js';

@Module({
  imports: [AuthModule, SampleModule, LabModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
