import { Module } from '@nestjs/common';
import { MenuModule } from '../menu/menu.module.js';
import { OperationsService } from './operations.service.js';
import { OperationsController } from './operations.controller.js';

@Module({ imports: [MenuModule], controllers: [OperationsController], providers: [OperationsService], exports: [OperationsService] })
export class OperationsModule {}
