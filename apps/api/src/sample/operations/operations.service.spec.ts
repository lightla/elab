import { BadRequestException, ConflictException } from '@nestjs/common';
import { OperationsService } from './operations.service.js';
import { MenuService } from '../menu/menu.service.js';
import { InMemoryMenuRepository } from '../menu/in-memory-menu.repository.js';

describe('Luồng vận hành quán', () => {
  let service: OperationsService;
  let menu: MenuService;
  beforeEach(() => { menu = new MenuService(new InMemoryMenuRepository()); service = new OperationsService(menu); });
  function servedOrder() {
    const order = service.openOrder('table-1');
    service.setLine(order.id, { menuItemId: 'coffee-milk', quantity: 2 });
    service.changeStatus(order.id, { status: 'preparing' });
    service.changeStatus(order.id, { status: 'served' });
    return order;
  }
  it('không mở hai order trên cùng một bàn', () => {
    service.openOrder('table-1');
    expect(() => service.openOrder('table-1')).toThrow(ConflictException);
    expect(service.listTables()[0].orderId).toBeTruthy();
  });
  it('chặn món ngừng bán và số lượng sai', () => {
    const order = service.openOrder('table-1');
    menu.update('coffee-milk', { isAvailable: false });
    expect(() => service.setLine(order.id, { menuItemId: 'coffee-milk', quantity: 1 })).toThrow(ConflictException);
    expect(() => service.setLine(order.id, { menuItemId: 'coffee-black', quantity: -1 })).toThrow(BadRequestException);
    expect(() => service.setLine(order.id, { menuItemId: 'coffee-black', quantity: 1.5 })).toThrow(BadRequestException);
  });
  it('giữ giá lúc gọi món khi menu thay đổi', () => {
    const order = service.openOrder('table-1');
    service.setLine(order.id, { menuItemId: 'coffee-milk', quantity: 2 });
    menu.update('coffee-milk', { price: 50000 });
    expect(service.setLine(order.id, { menuItemId: 'coffee-milk', quantity: 3 }).total).toBe(90000);
  });
  it('không gửi order rỗng và không sửa sau pha chế', () => {
    const order = service.openOrder('table-1');
    expect(() => service.changeStatus(order.id, { status: 'preparing' })).toThrow(BadRequestException);
    service.setLine(order.id, { menuItemId: 'coffee-milk', quantity: 1 });
    service.changeStatus(order.id, { status: 'preparing' });
    expect(() => service.setLine(order.id, { menuItemId: 'coffee-milk', quantity: 2 })).toThrow(ConflictException);
  });
  it('thu đủ tiền, trả tiền thừa, không thu lặp và giải phóng bàn', () => {
    const order = servedOrder();
    expect(() => service.pay(order.id, { method: 'cash', received: 50000 })).toThrow(BadRequestException);
    const receipt = service.pay(order.id, { method: 'cash', received: 100000 });
    expect(receipt).toMatchObject({ total: 60000, change: 40000 });
    expect(() => service.pay(order.id, { method: 'cash', received: 100000 })).toThrow(ConflictException);
    expect(service.listReceipts()).toHaveLength(1);
    expect(service.listTables()[0].orderId).toBeNull();
    expect(service.openOrder('table-1').id).not.toBe(order.id);
  });
  it('hủy giải phóng bàn và không thể thanh toán order hủy', () => {
    const order = service.openOrder('table-1');
    expect(() => service.removeTable('table-1')).toThrow(ConflictException);
    service.changeStatus(order.id, { status: 'cancelled' });
    expect(service.listTables()[0].orderId).toBeNull();
    expect(() => service.pay(order.id, { method: 'transfer' })).toThrow(ConflictException);
  });
});
