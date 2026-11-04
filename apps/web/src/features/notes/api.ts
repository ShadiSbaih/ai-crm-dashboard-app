import type { Note, NoteFilters, NoteInput, UpdateNoteInput } from '@crm/contracts';
import { list, remove, request } from '../../shared/lib/http';
export const notesApi = {
  list: (params?: NoteFilters) => list<Note>('/notes', params),
  create: (data: NoteInput) => request<Note>({ method: 'POST', url: '/notes', data }),
  update: (id: string, data: UpdateNoteInput) =>
    request<Note>({ method: 'PATCH', url: `/notes/${id}`, data }),
  remove: (id: string) => remove(`/notes/${id}`),
};
