import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../auth/access.js';
import { MenuService } from './menu.service.js';
export class CategoryInput { @ApiProperty({ example: 'Trà' }) name!: string; }
@ApiTags('categories')
@Controller('sample/categories')
export class CategoriesController {
  constructor(private readonly menu: MenuService) {}
  @Get() list() { return this.menu.listCategories(); }
  @Roles('owner', 'manager') @Post() create(@Body() input: CategoryInput) { return this.menu.saveCategory(input); }
  @Roles('owner', 'manager') @Patch(':id') update(@Param('id') id: string, @Body() input: CategoryInput) { return this.menu.saveCategory(input, id); }
  @Roles('owner', 'manager') @Delete(':id') remove(@Param('id') id: string) { return this.menu.removeCategory(id); }
}
