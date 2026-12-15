import {
  BadRequestException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { LabService } from './lab.service.js';
import { InMemoryNotesRepository } from './notes.repository.js';

describe('LabService', () => {
  let service: LabService;
  beforeEach(() => {
    service = new LabService(new InMemoryNotesRepository());
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('normalizes titles, supplies defaults and preserves omitted patch fields', () => {
    const input = { title: '  Learn HTTP  ' };
    const note = service.create(input);
    expect(note).toEqual({
      id: expect.any(String),
      title: 'Learn HTTP',
      content: '',
      completed: false,
    });
    expect(input.title).toBe('  Learn HTTP  ');
    expect(service.update(note.id, { completed: true })).toEqual({
      ...note,
      completed: true,
    });
  });

  it.each([
    null,
    [],
    'title',
    {},
    { title: ' ' },
    { title: 'a'.repeat(121) },
    { title: 1 },
    { title: 'ok', content: null },
    { title: 'ok', content: 'a'.repeat(2001) },
    { title: 'ok', completed: 'false' },
    { title: 'ok', id: 'injected' },
    { title: 'ok', extra: true },
  ])('rejects invalid create input %j', (input) => {
    expect(() => service.create(input)).toThrow(BadRequestException);
  });

  it.each([
    { title: null },
    { title: undefined },
    { completed: undefined },
    { completed: 0 },
    { content: null },
    { extra: true },
  ])('rejects invalid patch input %j without changing storage', (input) => {
    const before = service.findById('note-1');
    expect(() => service.update('note-1', input)).toThrow(BadRequestException);
    expect(service.findById('note-1')).toEqual(before);
  });

  it('accepts exact limits and returns detached repository values', async () => {
    const note = service.create({
      title: ` ${'a'.repeat(120)} `,
      content: 'b'.repeat(2000),
      completed: false,
    });
    note.title = 'mutated';
    const all = await service.findAll();
    all[0].content = 'mutated';
    expect(service.findById(note.id).title).toHaveLength(120);
    expect(service.findById('note-1').content).not.toBe('mutated');
    expect(
      await new LabService(new InMemoryNotesRepository()).findAll(),
    ).toHaveLength(2);
  });

  it('reports missing reads, updates and deletes', () => {
    expect(() => service.findById('missing')).toThrow(NotFoundException);
    expect(() => service.update('missing', { title: 'valid' })).toThrow(
      NotFoundException,
    );
    expect(() => service.remove('missing')).toThrow(NotFoundException);
  });

  it('caps delay at 2000 ms and simulates failure after waiting', async () => {
    vi.useFakeTimers();
    const pending = service.findAll({ delayMs: '999999' });
    const resolved = vi.fn();
    void pending.then(resolved);
    await vi.advanceTimersByTimeAsync(1999);
    expect(resolved).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(await pending).toHaveLength(2);
    const failure = expect(
      service.findAll({ fail: 'true', delayMs: '10' }),
    ).rejects.toThrow(ServiceUnavailableException);
    await vi.advanceTimersByTimeAsync(10);
    await failure;
  });

  it.each([
    { delayMs: '-1' },
    { delayMs: 'NaN' },
    { delayMs: ['1', '2'] },
    { delayMs: '1.5' },
    { fail: 'yes' },
  ])('rejects invalid query %j', async (query) => {
    await expect(service.findAll(query)).rejects.toThrow(BadRequestException);
  });
});
