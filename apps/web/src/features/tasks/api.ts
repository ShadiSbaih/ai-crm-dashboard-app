import type { Task, TaskFilters, TaskInput, UpdateTaskInput } from '@crm/contracts';
import { list, remove, request } from '../../shared/lib/http';
export const tasksApi = {
  list: (params?: TaskFilters) => list<Task>('/tasks', params),
  create: (data: TaskInput) => request<Task>({ method: 'POST', url: '/tasks', data }),
  update: (id: string, data: UpdateTaskInput) =>
    request<Task>({ method: 'PATCH', url: `/tasks/${id}`, data }),
  remove: (id: string) => remove(`/tasks/${id}`),
};
