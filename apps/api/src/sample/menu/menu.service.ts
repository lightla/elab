import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MENU_REPOSITORY } from './menu.repository.js';
import type { MenuRepository } from './menu.repository.js';
import { CreateMenuItemInput, UpdateMenuItemInput } from './menu.types.js';

@Injectable()
export class MenuService {
  private categories = [{ id: 'coffee', name: 'Cà phê' }, { id: 'tea', name: 'Trà & đồ uống' }];
  constructor(
    @Inject(MENU_REPOSITORY)
    private readonly menuRepository: MenuRepository,
  ) {}

  findAll() {
    return this.menuRepository.findAll();
  }

  listCategories() { return structuredClone(this.categories); }
  saveCategory(input: { name: string }, id?: string) {
    if (!input || typeof input.name !== 'string' || !input.name.trim() || input.name.length > 80) throw new BadRequestException('Tên danh mục từ 1 đến 80 ký tự');
    const name = input.name.trim();
    if (this.categories.some((row) => row.id !== id && row.name.toLowerCase() === name.toLowerCase())) throw new ConflictException('Danh mục đã tồn tại');
    if (id) {
      const row = this.categories.find((row) => row.id === id);
      if (!row) throw new NotFoundException('Không tìm thấy danh mục');
      row.name = name; return { ...row };
    }
    const category = { id: randomUUID(), name }; this.categories.push(category); return { ...category };
  }
  removeCategory(id: string) {
    // Giữ toàn vẹn tham chiếu trong mock: không để món trỏ vào danh mục đã xóa.
    // Với PostgreSQL, quy tắc này cần được bảo vệ thêm bằng foreign key.
    if (!this.categories.some((row) => row.id === id)) throw new NotFoundException('Không tìm thấy danh mục');
    if (this.findAll().some((item) => item.categoryId === id)) throw new ConflictException('Chuyển món sang danh mục khác trước khi xóa');
    this.categories = this.categories.filter((row) => row.id !== id);
  }

  findById(id: string) {
    const item = this.menuRepository.findById(id);
    if (!item) throw new NotFoundException(`Menu item '${id}' not found`);
    return item;
  }

  create(input: CreateMenuItemInput) {
    this.validate(input, true);
    return this.menuRepository.create(input);
  }

  update(id: string, input: UpdateMenuItemInput) {
    this.findById(id);
    this.validate(input, false);
    return this.menuRepository.update(id, input);
  }

  remove(id: string) {
    this.findById(id);
    this.menuRepository.delete(id);
  }

  // Kiểm tra ở server vì request trực tiếp có thể bỏ qua validation HTML.
  private validate(input: UpdateMenuItemInput, required: boolean) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new BadRequestException('Dữ liệu món không hợp lệ');
    if ((required || input.name !== undefined) && (typeof input.name !== 'string' || !input.name.trim() || input.name.length > 120)) throw new BadRequestException('Tên món cần từ 1 đến 120 ký tự');
    if ((required || input.price !== undefined) && (typeof input.price !== 'number' || !Number.isSafeInteger(input.price) || input.price < 0 || input.price > 100000000)) throw new BadRequestException('Giá phải là số nguyên từ 0 đến 100.000.000');
    if (input.description !== undefined && (typeof input.description !== 'string' || input.description.length > 2000)) throw new BadRequestException('Mô tả tối đa 2000 ký tự');
    if (input.isAvailable !== undefined && typeof input.isAvailable !== 'boolean') throw new BadRequestException('Trạng thái bán phải là boolean');
    if (input.categoryId !== undefined && (typeof input.categoryId !== 'string' || (input.categoryId !== '' && !this.categories.some((row) => row.id === input.categoryId)))) throw new BadRequestException('Danh mục không tồn tại');
    for (const key of Object.keys(input)) if (!['name', 'price', 'description', 'isAvailable', 'categoryId'].includes(key)) throw new BadRequestException(`Trường không được hỗ trợ: ${key}`);
    if (input.name) input.name = input.name.trim();
  }
}
