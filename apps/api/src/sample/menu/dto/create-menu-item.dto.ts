import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMenuItemDto {
  @ApiPropertyOptional({ example: 'coffee' })
  categoryId?: string;
  @ApiProperty({ example: 'Cà phê sữa' })
  name!: string;

  @ApiPropertyOptional({ example: 'Cà phê pha cùng sữa đặc.' })
  description?: string;

  @ApiProperty({ example: 30000, minimum: 0 })
  price!: number;

  @ApiPropertyOptional({ example: true, default: true })
  isAvailable?: boolean;
}
