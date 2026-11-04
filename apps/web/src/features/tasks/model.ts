import type { Task } from '@crm/contracts';
import { isPast, isToday } from 'date-fns';
export const PRIORITY_BAR = {
  High: 'bg-rose-400',
  Medium: 'bg-amber-400',
  Low: 'bg-slate-300',
};

export const GROUPS = [
  {
    key: 'overdue',
    label: 'Overdue',
    labelClass: 'text-rose-700',
    countClass: 'bg-rose-50 text-rose-700',
  },
  {
    key: 'today',
    label: 'Due today',
    labelClass: 'text-amber-700',
    countClass: 'bg-amber-50 text-amber-700',
  },
  {
    key: 'upcoming',
    label: 'Upcoming',
    labelClass: 'text-ink',
    countClass: 'bg-surface-muted text-ink-soft',
  },
  {
    key: 'nodate',
    label: 'No due date',
    labelClass: 'text-ink-soft',
    countClass: 'bg-surface-muted text-ink-soft',
  },
  {
    key: 'completed',
    label: 'Completed',
    labelClass: 'text-brand-700',
    countClass: 'bg-brand-50 text-brand-700',
  },
];

export const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'Pending', label: 'Pending' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Completed', label: 'Completed' },
];

export function isOverdue(task: Task) {
  if (!task.dueDate || task.status === 'Completed') return false;
  const d = new Date(task.dueDate);
  return isPast(d) && !isToday(d);
}

export function groupKey(task: Task) {
  if (task.status === 'Completed') return 'completed';
  if (!task.dueDate) return 'nodate';
  const d = new Date(task.dueDate);
  if (isToday(d)) return 'today';
  if (isPast(d)) return 'overdue';
  return 'upcoming';
}
