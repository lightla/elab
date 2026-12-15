import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { MenuService } from './menu.service.js';
import { InMemoryMenuRepository } from './in-memory-menu.repository.js';

describe('Menu nghiệp vụ', () => {
  let service: MenuService;
  beforeEach(() => { service = new MenuService(new InMemoryMenuRepository()); });

  it('tạo, sửa, đọc và xóa cùng một món', () => {
    const item = service.create({ name: ' Trà đào ', price: 35000 });
    expect(item.name).toBe('Trà đào');
    service.update(item.id, { price: 40000, isAvailable: false });
    expect(service.findById(item.id)).toMatchObject({ price: 40000, isAvailable: false });
    service.remove(item.id);
    expect(() => service.findById(item.id)).toThrow(NotFoundException);
  });

  it.each([-1, 0.5, NaN, Infinity, 100000001])('từ chối giá không hợp lệ %s', (price) => {
    expect(() => service.create({ name: 'Test', price })).toThrow(BadRequestException);
  });

  it('không cho request gán lại id qua mass assignment', () => {
    expect(() => service.update('coffee-black', { id: 'changed' } as never)).toThrow(BadRequestException);
    expect(service.findById('coffee-black').id).toBe('coffee-black');
  });

  it('danh mục có tên duy nhất và sửa được tên', () => {
    const category = service.saveCategory({ name: ' Nước ép ' });
    expect(category.name).toBe('Nước ép');
    expect(() => service.saveCategory({ name: 'nước ép' })).toThrow(ConflictException);
    expect(service.saveCategory({ name: 'Sinh tố' }, category.id).name).toBe('Sinh tố');
    service.removeCategory(category.id);
    expect(service.listCategories().some((row) => row.id === category.id)).toBe(false);
  });

  it('bảo vệ liên kết danh mục và món', () => {
    expect(() => service.removeCategory('coffee')).toThrow(ConflictException);
    expect(() => service.create({ name: 'Món lỗi', price: 20000, categoryId: 'missing' })).toThrow(BadRequestException);
    const category = service.saveCategory({ name: 'Món mới' });
    const item = service.create({ name: 'Test', price: 20000, categoryId: category.id });
    expect(() => service.removeCategory(category.id)).toThrow(ConflictException);
    service.update(item.id, { categoryId: '' });
    service.removeCategory(category.id);
    expect(service.findById(item.id).categoryId).toBe('');
  });
});
