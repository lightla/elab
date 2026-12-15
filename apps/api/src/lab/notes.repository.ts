import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

export interface Note {
  id: string;
  title: string;
  content: string;
  completed: boolean;
}
export type NoteUpdate = Partial<Omit<Note, 'id'>>;

// Token tách hợp đồng khỏi nơi lưu trữ để bài học có thể thay memory bằng database.
export const NOTES_REPOSITORY = Symbol('NOTES_REPOSITORY');
export interface NotesRepository {
  findAll(): Note[];
  findById(id: string): Note | undefined;
  create(input: Omit<Note, 'id'>): Note;
  update(id: string, input: NoteUpdate): Note | undefined;
  delete(id: string): boolean;
}

@Injectable()
export class InMemoryNotesRepository implements NotesRepository {
  // Mỗi instance có seed riêng để test và lần khởi động không chia sẻ state ngầm.
  private readonly notes = new Map<string, Note>([
    [
      'note-1',
      {
        id: 'note-1',
        title: 'Explore a request',
        content: 'Follow a request through the API layers.',
        completed: false,
      },
    ],
    [
      'note-2',
      {
        id: 'note-2',
        title: 'Practice updating state',
        content: 'Edit a note and inspect the response.',
        completed: true,
      },
    ],
  ]);

  findAll() {
    return [...this.notes.values()].map((note) => ({ ...note }));
  }
  findById(id: string) {
    const note = this.notes.get(id);
    return note && { ...note };
  }
  create(input: Omit<Note, 'id'>) {
    const note = { ...input, id: randomUUID() };
    this.notes.set(note.id, note);
    return { ...note };
  }
  update(id: string, input: NoteUpdate) {
    const note = this.notes.get(id);
    if (!note) return undefined;
    const updated = { ...note, ...input };
    this.notes.set(id, updated);
    return { ...updated };
  }
  delete(id: string) {
    return this.notes.delete(id);
  }
}
