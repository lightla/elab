import { Module } from '@nestjs/common';
import { MenuController } from './menu.controller.js';
import { InMemoryMenuRepository } from './in-memory-menu.repository.js';
import { MENU_REPOSITORY } from './menu.repository.js';
import { MenuService } from './menu.service.js';
import { CategoriesController } from './categories.controller.js';

@Module({
  exports: [MenuService],
  controllers: [MenuController, CategoriesController],
  providers: [
    MenuService,
    InMemoryMenuRepository,
    {
      provide: MENU_REPOSITORY,
      useExisting: InMemoryMenuRepository,
    },
  ],
})
export class MenuModule {}
