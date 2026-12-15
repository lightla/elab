import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiQuery,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/access.js';
import { CreateNoteDto, NoteDto, UpdateNoteDto } from './notes.dto.js';
import { LabService } from './lab.service.js';

// Lab công khai để người học thực hành HTTP trước khi học đăng nhập.
@Public()
@ApiTags('lab')
@Controller('lab')
export class LabController {
  constructor(private readonly lab: LabService) {}

  @Get('notes')
  @ApiOkResponse({ type: NoteDto, isArray: true })
  @ApiBadRequestResponse()
  @ApiServiceUnavailableResponse({
    description: 'Simulated failure when fail=true',
  })
  @ApiQuery({ name: 'fail', required: false, type: Boolean })
  @ApiQuery({
    name: 'delayMs',
    required: false,
    type: Number,
    description: 'Non-negative integer, capped at 2000 ms',
  })
  findAll(@Query() query: Record<string, unknown>) {
    return this.lab.findAll(query);
  }

  @Get('notes/:id')
  @ApiOkResponse({ type: NoteDto })
  @ApiNotFoundResponse()
  findById(@Param('id') id: string) {
    return this.lab.findById(id);
  }

  @Post('notes')
  @ApiCreatedResponse({ type: NoteDto })
  @ApiBadRequestResponse()
  create(@Body() input: CreateNoteDto) {
    return this.lab.create(input);
  }

  @Patch('notes/:id')
  @ApiOkResponse({ type: NoteDto })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  update(@Param('id') id: string, @Body() input: UpdateNoteDto) {
    return this.lab.update(id, input);
  }

  @Delete('notes/:id')
  @HttpCode(204)
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  remove(@Param('id') id: string) {
    this.lab.remove(id);
  }

  @Get('architecture')
  architecture() {
    return this.lab.architecture();
  }
}
