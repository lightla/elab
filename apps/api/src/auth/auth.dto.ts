import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
export class LoginInput {
  @ApiProperty({ example: 'owner' }) username!: string;
  @ApiProperty({ example: 'owner' }) password!: string;
}
export class StaffInput {
  @ApiProperty() name!: string;
  @ApiProperty() username!: string;
  @ApiProperty({ minLength: 8 }) password!: string;
  @ApiProperty({ enum: ['owner', 'manager', 'staff', 'cashier'] }) role!: 'owner' | 'manager' | 'staff' | 'cashier';
}
export class StaffUpdateInput {
  @ApiPropertyOptional() name?: string;
  @ApiPropertyOptional({ enum: ['owner', 'manager', 'staff', 'cashier'] }) role?: 'owner' | 'manager' | 'staff' | 'cashier';
  @ApiPropertyOptional() active?: boolean;
}
