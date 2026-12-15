import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { OperationsService } from './operations.service.js';
import { Roles } from '../../auth/access.js';
import { OpenOrderInput, OrderLineInput, OrderStatusInput, PaymentInput, TableInput } from './operations.dto.js';

@ApiTags('operations')
@Controller('sample')
export class OperationsController {
  constructor(private readonly operations: OperationsService) {}
  @Get('tables') tables() { return this.operations.listTables(); }
  @Roles('owner', 'manager') @Post('tables') createTable(@Body() body: TableInput) { return this.operations.createTable(body); }
  @Roles('owner', 'manager') @Delete('tables/:id') removeTable(@Param('id') id: string) { return this.operations.removeTable(id); }
  @Get('orders') orders() { return this.operations.listOrders(); }
  @Post('orders') open(@Body() body: OpenOrderInput) { return this.operations.openOrder(body?.tableId); }
  @Patch('orders/:id/lines') lines(@Param('id') id: string, @Body() body: OrderLineInput) { return this.operations.setLine(id, body); }
  @Patch('orders/:id/status') status(@Param('id') id: string, @Body() body: OrderStatusInput) { return this.operations.changeStatus(id, body); }
  @Roles('owner', 'manager', 'cashier') @Post('orders/:id/pay') pay(@Param('id') id: string, @Body() body: PaymentInput) { return this.operations.pay(id, body); }
  @Roles('owner', 'manager', 'cashier') @Get('payments') payments() { return this.operations.listReceipts(); }
}
