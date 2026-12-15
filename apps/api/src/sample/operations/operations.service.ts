import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MenuService } from '../menu/menu.service.js';
import { OrderLineInput, OrderStatusInput, PaymentInput, TableInput } from './operations.dto.js';

export type CafeTable = { id: string; name: string; seats: number };
export type OrderLine = { menuItemId: string; name: string; price: number; quantity: number };
export type CafeOrder = { id: string; tableId: string; tableName: string; status: 'open' | 'preparing' | 'served' | 'paid' | 'cancelled'; lines: OrderLine[]; createdAt: string; total: number };
export type Receipt = { id: string; orderId: string; tableName: string; lines: OrderLine[]; total: number; method: 'cash' | 'transfer'; received: number; change: number; paidAt: string };

@Injectable()
export class OperationsService {
  private tables: CafeTable[] = Array.from({ length: 6 }, (_, index) => ({ id: `table-${index + 1}`, name: `Bàn ${String(index + 1).padStart(2, '0')}`, seats: 4 }));
  private orders: CafeOrder[] = [];
  private receipts: Receipt[] = [];
  constructor(private readonly menu: MenuService) {}

  // Snapshot trả ra ngoài để controller/client không sửa được mảng trong repository.
  listTables() { return this.tables.map((table) => ({ ...table, orderId: this.activeFor(table.id)?.id ?? null })); }
  listOrders() { return structuredClone(this.orders); }
  listReceipts() { return structuredClone(this.receipts); }
  private activeFor(tableId: string) { return this.orders.find((order) => order.tableId === tableId && !['paid', 'cancelled'].includes(order.status)); }
  private table(id: string) { const table = this.tables.find((row) => row.id === id); if (!table) throw new NotFoundException('Không tìm thấy bàn'); return table; }
  private order(id: string) { const order = this.orders.find((row) => row.id === id); if (!order) throw new NotFoundException('Không tìm thấy order'); return order; }
  private editable(id: string) { const order = this.order(id); if (order.status !== 'open') throw new ConflictException('Chỉ sửa món khi order đang mở'); return order; }

  createTable(input: TableInput) {
    if (!input || typeof input.name !== 'string' || !input.name.trim() || input.name.length > 80 || !Number.isInteger(input.seats) || input.seats < 1 || input.seats > 30) throw new BadRequestException('Tên bàn hợp lệ và số ghế từ 1 đến 30');
    if (this.tables.some((row) => row.name.toLowerCase() === input.name.trim().toLowerCase())) throw new ConflictException('Tên bàn đã tồn tại');
    const table = { id: randomUUID(), name: input.name.trim(), seats: input.seats };
    this.tables.push(table); return { ...table, orderId: null };
  }
  removeTable(id: string) {
    this.table(id);
    if (this.activeFor(id)) throw new ConflictException('Không xóa bàn đang có khách');
    this.tables = this.tables.filter((row) => row.id !== id);
  }
  openOrder(tableId: string) {
    const table = this.table(tableId);
    if (this.activeFor(tableId)) throw new ConflictException('Bàn này đã có order đang hoạt động');
    const order: CafeOrder = { id: randomUUID(), tableId, tableName: table.name, status: 'open', lines: [], total: 0, createdAt: new Date().toISOString() };
    this.orders.unshift(order); return structuredClone(order);
  }
  setLine(id: string, input: OrderLineInput) {
    const order = this.editable(id);
    if (!input || typeof input.menuItemId !== 'string' || !Number.isInteger(input.quantity) || input.quantity < 0 || input.quantity > 99) throw new BadRequestException('Số lượng phải từ 0 đến 99');
    const existing = order.lines.find((line) => line.menuItemId === input.menuItemId);
    if (input.quantity === 0) order.lines = order.lines.filter((line) => line.menuItemId !== input.menuItemId);
    else if (existing) existing.quantity = input.quantity;
    else {
      const item = this.menu.findById(input.menuItemId);
      if (!item.isAvailable) throw new ConflictException('Món đang tạm ngừng bán');
      // Lưu snapshot giá tại lúc gọi món để sửa menu sau này không đổi hóa đơn cũ.
      order.lines.push({ menuItemId: item.id, name: item.name, price: item.price, quantity: input.quantity });
    }
    order.total = order.lines.reduce((total, line) => total + line.price * line.quantity, 0);
    return structuredClone(order);
  }
  changeStatus(id: string, input: OrderStatusInput) {
    const order = this.order(id);
    const allowed: Record<string, string[]> = { open: ['preparing', 'cancelled'], preparing: ['served', 'cancelled'], served: ['cancelled'] };
    if (!input || !allowed[order.status]?.includes(input.status)) throw new ConflictException('Không thể chuyển trạng thái order này');
    if (input.status !== 'cancelled' && order.lines.length === 0) throw new BadRequestException('Cần ít nhất một món');
    order.status = input.status; return structuredClone(order);
  }
  pay(id: string, input: PaymentInput) {
    const order = this.order(id);
    if (order.status !== 'served') throw new ConflictException('Chỉ thanh toán order đã phục vụ; order đã thanh toán không thể thu lần hai');
    if (!input || !['cash', 'transfer'].includes(input.method)) throw new BadRequestException('Chọn tiền mặt hoặc chuyển khoản');
    const received = input.method === 'transfer' ? order.total : input.received;
    if (typeof received !== 'number' || !Number.isSafeInteger(received) || received < order.total) throw new BadRequestException('Tiền nhận phải đủ trả hóa đơn');
    // Đoạn đồng bộ không có await: kiểm tra và ghi nhận nguyên khối trong mock một process.
    // Khi chuyển PostgreSQL cần transaction + unique(orderId) để bảo vệ nhiều server.
    const receipt: Receipt = { id: randomUUID(), orderId: id, tableName: order.tableName, lines: structuredClone(order.lines), total: order.total, received, change: received - order.total, method: input.method, paidAt: new Date().toISOString() };
    this.receipts.unshift(receipt); order.status = 'paid'; return structuredClone(receipt);
  }
}
