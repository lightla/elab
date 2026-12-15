import { BadRequestException } from '@nestjs/common';
import { SettingsController } from './settings.controller.js';
describe('Cấu hình quán', () => {
  it('lưu cấu hình hợp lệ và không cho chèn trường ngoài hợp đồng', () => {
    const controller = new SettingsController();
    expect(controller.update({ name: ' Quán mới ', address: 'HCM', phone: '123', receiptNote: 'Cảm ơn' }).name).toBe('Quán mới');
    expect(() => controller.update({ name: '', address: '', phone: '', receiptNote: '' })).toThrow(BadRequestException);
    expect(() => controller.update({ name: 'Test', admin: true } as never)).toThrow(BadRequestException);
    expect(controller.get().name).toBe('Quán mới');
  });
});
