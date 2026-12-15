import type { NoteDto } from './notes-api';
// Mapper thuần: biến DTO thành dữ liệu hiển thị, không fetch và không sửa dữ liệu nguồn.
export function toNoteCard(note: NoteDto) {
  return { ...note, statusLabel: note.completed ? 'Đã hoàn thành' : 'Đang học', preview: note.content.length > 160 ? `${note.content.slice(0, 160)}…` : note.content };
}
