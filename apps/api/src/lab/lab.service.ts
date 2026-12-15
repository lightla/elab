import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { NOTES_REPOSITORY } from './notes.repository.js';
import type { NotesRepository } from './notes.repository.js';
import type { UpdateNoteDto } from './notes.dto.js';

@Injectable()
export class LabService {
  constructor(
    @Inject(NOTES_REPOSITORY) private readonly notes: NotesRepository,
  ) {}

  async findAll(query: Record<string, unknown> = {}) {
    if (
      query.fail !== undefined &&
      query.fail !== 'true' &&
      query.fail !== 'false'
    )
      throw new BadRequestException('fail must be true or false');
    let delay = 0;
    if (query.delayMs !== undefined) {
      if (typeof query.delayMs !== 'string' || !/^\d+$/.test(query.delayMs))
        throw new BadRequestException('delayMs must be a non-negative integer');
      delay = Math.min(Number(query.delayMs), 2000);
    }
    // Giới hạn độ trễ để mô phỏng loading mà không giữ request quá lâu.
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    if (query.fail === 'true')
      throw new ServiceUnavailableException('Simulated Lab failure');
    return this.notes.findAll();
  }
  findById(id: string) {
    const note = this.notes.findById(id);
    if (!note) throw new NotFoundException('Note not found');
    return note;
  }
  create(input: unknown) {
    const value = this.validate(input, true);
    return this.notes.create({
      title: value.title!,
      content: value.content ?? '',
      completed: value.completed ?? false,
    });
  }
  update(id: string, input: unknown) {
    const value = this.validate(input, false);
    const note = this.notes.update(id, value);
    if (!note) throw new NotFoundException('Note not found');
    return note;
  }
  remove(id: string) {
    if (!this.notes.delete(id)) throw new NotFoundException('Note not found');
  }
  architecture() {
    return {
      trace: [
        {
          layer: 'controller',
          component: 'LabController',
          responsibility: 'Map HTTP requests to service calls',
        },
        {
          layer: 'service',
          component: 'LabService',
          responsibility: 'Validate input and apply application rules',
        },
        {
          layer: 'repository',
          component: 'InMemoryNotesRepository',
          responsibility: 'Store and retrieve notes through NOTES_REPOSITORY',
        },
      ],
      storage: 'in-memory; resets on restart',
    };
  }

  private validate(input: unknown, required: boolean): UpdateNoteDto {
    // TypeScript không bảo vệ dữ liệu HTTP lúc chạy; whitelist ngăn ghi đè id.
    if (!input || typeof input !== 'object' || Array.isArray(input))
      throw new BadRequestException('Expected a note object');
    const value = input as Record<string, unknown>;
    for (const key of Object.keys(value))
      if (!['title', 'content', 'completed'].includes(key))
        throw new BadRequestException(`Unexpected field: ${key}`);
    const result: UpdateNoteDto = {};
    if (required || Object.hasOwn(value, 'title')) {
      if (
        typeof value.title !== 'string' ||
        value.title.trim().length < 1 ||
        value.title.trim().length > 120
      )
        throw new BadRequestException(
          'title must contain 1..120 characters after trimming',
        );
      result.title = value.title.trim();
    }
    if (Object.hasOwn(value, 'content')) {
      if (typeof value.content !== 'string' || value.content.length > 2000)
        throw new BadRequestException(
          'content must be a string of at most 2000 characters',
        );
      result.content = value.content;
    }
    if (Object.hasOwn(value, 'completed')) {
      if (typeof value.completed !== 'boolean')
        throw new BadRequestException('completed must be a boolean');
      result.completed = value.completed;
    }
    return result;
  }
}
