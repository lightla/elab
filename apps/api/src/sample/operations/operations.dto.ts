import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TableInput {
  @ApiProperty({ example: 'Bàn 01' }) name!: string;
  @ApiProperty({ example: 4 }) seats!: number;
}
export class OpenOrderInput {
  @ApiProperty({ example: 'table-1' }) tableId!: string;
}
export class OrderLineInput {
  @ApiProperty({ example: 'coffee-milk' }) menuItemId!: string;
  @ApiProperty({ example: 2, minimum: 0, maximum: 99 }) quantity!: number;
}
export class OrderStatusInput {
  @ApiProperty({ enum: ['preparing', 'served', 'cancelled'] }) status!: 'preparing' | 'served' | 'cancelled';
}
export class PaymentInput {
  @ApiProperty({ example: 'cash', enum: ['cash', 'transfer'] }) method!: 'cash' | 'transfer';
  @ApiPropertyOptional({ example: 100000 }) received?: number;
}
