import { BadRequestException, Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../auth/access.js';
export class SettingsInput {
  @ApiProperty({ example: 'Lab Cafe' }) name!: string;
  @ApiProperty({ example: '12 Nguyễn Huệ' }) address!: string;
  @ApiProperty({ example: '0901234567' }) phone!: string;
  @ApiProperty({ example: 'Cảm ơn bạn đã ghé Lab!' }) receiptNote!: string;
}
@ApiTags('settings')
@Controller('sample/settings')
export class SettingsController {
  private settings: SettingsInput = { name: 'Lab Cafe', address: '', phone: '', receiptNote: 'Cảm ơn bạn đã ghé Lab!' };
  @Get() get() {
    return {
      name: this.settings.name,
      address: this.settings.address,
      phone: this.settings.phone,
      receiptNote: this.settings.receiptNote,
    };
  }
  @Roles('owner', 'manager') @Patch()
  update(@Body() input: SettingsInput) {
    // Chỉ nhận trường đã định nghĩa; không Object.assign trực tiếp body vào cấu hình.
    if (!input || Object.keys(input).some((key) => !['name', 'address', 'phone', 'receiptNote'].includes(key))) throw new BadRequestException('Cấu hình không hợp lệ');
    for (const key of ['name', 'address', 'phone', 'receiptNote'] as const) if (typeof input[key] !== 'string' || input[key].length > 300) throw new BadRequestException('Mỗi trường tối đa 300 ký tự');
    if (!input.name.trim()) throw new BadRequestException('Cần tên quán');
    this.settings = { name: input.name.trim(), address: input.address.trim(), phone: input.phone.trim(), receiptNote: input.receiptNote.trim() };
    return this.get();
  }
}
