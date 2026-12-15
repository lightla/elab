import { api } from '@/lib/api';
import type { components } from '@/lib/generated/api';
export type NoteDto = components['schemas']['NoteDto'];

// Feature adapter giữ cách gọi HTTP ở một nơi. UI không phụ thuộc client fetch/Axios cụ thể.
export function listNotes(simulateError: boolean, signal?: AbortSignal) {
  return api<NoteDto[]>(`/lab/notes?delayMs=500${simulateError ? '&fail=true' : ''}`, { signal });
}
