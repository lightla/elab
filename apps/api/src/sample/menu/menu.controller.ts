import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateMenuItemDto } from './dto/create-menu-item.dto.js';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto.js';
import { MenuService } from './menu.service.js';
import { Roles } from '../../auth/access.js';

@ApiTags('menu')
@Controller('sample/menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách món' })
  findAll() {
    return this.menuService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy một món theo id' })
  findById(@Param('id') id: string) {
    return this.menuService.findById(id);
  }

  @Post()
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Tạo món mới trong memory' })
  create(@Body() input: CreateMenuItemDto) {
    return this.menuService.create(input);
  }

  @Patch(':id')
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Cập nhật món trong memory' })
  update(@Param('id') id: string, @Body() input: UpdateMenuItemDto) {
    return this.menuService.update(id, input);
  }

  @Delete(':id')
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Xóa món khỏi memory' })
  remove(@Param('id') id: string) {
    this.menuService.remove(id);
  }
}
