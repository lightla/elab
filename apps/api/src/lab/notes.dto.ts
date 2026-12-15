import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateNoteDto {
  @ApiProperty({ minLength: 1, maxLength: 120 })
  title!: string;
  @ApiPropertyOptional({ maxLength: 2000, default: '' })
  content?: string;
  @ApiPropertyOptional({ default: false })
  completed?: boolean;
}

export class UpdateNoteDto {
  @ApiPropertyOptional({ minLength: 1, maxLength: 120 })
  title?: string;
  @ApiPropertyOptional({ maxLength: 2000 })
  content?: string;
  @ApiPropertyOptional()
  completed?: boolean;
}

export class NoteDto {
  @ApiProperty()
  id!: string;
  @ApiProperty()
  title!: string;
  @ApiProperty()
  content!: string;
  @ApiProperty()
  completed!: boolean;
}
