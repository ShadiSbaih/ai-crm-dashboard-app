import type { TaskFilters, TaskInput, UpdateTaskInput } from '@crm/contracts';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useFeatureInvalidation } from '../../shared/lib/query';
import { useAuth } from '../auth/AuthContext';
import { tasksApi } from './api';
export function useTasksQuery(params: TaskFilters = {}) {
  const { user } = useAuth();
  const queryKey = [user?.id, 'tasks', 'list', params] as const;
  return {
    ...useQuery({ queryKey, queryFn: () => tasksApi.list(params), enabled: Boolean(user) }),
    queryKey,
  };
}
export function useTaskMutations() {
  const invalidate = useFeatureInvalidation();
  const onSuccess = () => invalidate('tasks', 'dashboard');
  return {
    create: useMutation({ mutationFn: (input: TaskInput) => tasksApi.create(input), onSuccess }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
        tasksApi.update(id, input),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: tasksApi.remove, onSuccess }),
  };
}
