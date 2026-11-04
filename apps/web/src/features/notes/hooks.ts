import type { NoteFilters, NoteInput, UpdateNoteInput } from '@crm/contracts';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useFeatureInvalidation } from '../../shared/lib/query';
import { useAuth } from '../auth/AuthContext';
import { notesApi } from './api';
export function useNotesQuery(params: NoteFilters = {}) {
  const { user } = useAuth();
  const queryKey = [user?.id, 'notes', 'list', params] as const;
  return {
    ...useQuery({ queryKey, queryFn: () => notesApi.list(params), enabled: Boolean(user) }),
    queryKey,
  };
}
export function useNoteMutations() {
  const invalidate = useFeatureInvalidation();
  const onSuccess = () => invalidate('notes', 'dashboard');
  return {
    create: useMutation({ mutationFn: (input: NoteInput) => notesApi.create(input), onSuccess }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: UpdateNoteInput }) =>
        notesApi.update(id, input),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: notesApi.remove, onSuccess }),
  };
}
