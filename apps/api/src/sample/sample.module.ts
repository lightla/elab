import { Module } from '@nestjs/common';
import { MenuModule } from './menu/menu.module.js';
import { OperationsModule } from './operations/operations.module.js';
import { SettingsController } from './settings/settings.controller.js';
// Nghiệp vụ cafe chỉ là sample để đọc một luồng full-stack lớn hơn bài lab nhỏ.
@Module({ imports: [MenuModule, OperationsModule], controllers: [SettingsController] })
export class SampleModule {}
