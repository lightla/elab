import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { SampleModule } from './sample/sample.module.js';
import { LabModule } from './lab/lab.module.js';
import { LearningProjectsModule } from './projects/learning-projects.module.js';

@Module({
  imports: [AuthModule, SampleModule, LabModule, LearningProjectsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
