import { Module } from '@nestjs/common';
import { LearningProjectsController } from './learning-projects.controller.js';
import { LearningProjectsService } from './learning-projects.service.js';

@Module({ controllers: [LearningProjectsController], providers: [LearningProjectsService] })
export class LearningProjectsModule {}
