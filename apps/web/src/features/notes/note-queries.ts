import { queryOptions } from '@tanstack/react-query';
import { listNotes } from './notes-api';
import { toNoteCard } from './note-model';
export const noteKeys = { all: ['lab-notes'] as const, list: (fail: boolean) => ['lab-notes', fail] as const };
// Cấu hình query dùng lại cho useQuery/prefetch; mọi tham số request nằm trong key.
export function noteListOptions(fail: boolean) {
  return queryOptions({ queryKey: noteKeys.list(fail), queryFn: ({ signal }) => listNotes(fail, signal), select: (notes) => notes.map(toNoteCard) });
}
