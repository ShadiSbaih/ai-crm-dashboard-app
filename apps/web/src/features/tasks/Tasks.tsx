const EMPTY_TASKS: Task[] = [];
import type { Task } from '@crm/contracts';
import { useLeadsQuery } from '../leads/hooks';
import { TaskFormDialog } from './components/TaskFormDialog';
import { TaskRow } from './components/TaskRow';
import { GroupHeader, ProgressCard } from './components/TaskSections';
import { useTaskMutations, useTasksQuery } from './hooks';
import { GROUPS, STATUS_TABS, groupKey, isOverdue } from './model';
/**
 * Tasks / Follow-ups page — premium upgrade
 * Grouped timeline view (Overdue → Due Today → Upcoming → No date → Completed),
 * completion progress bar, priority accent bars, and full CRUD.
 */
import { AlertTriangle, CalendarCheck, CheckCircle2, Circle, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { ConfirmDialog } from '../../shared/common/ConfirmDialog';
import { EmptyState } from '../../shared/common/EmptyState';
import { PageHeader } from '../../shared/common/PageHeader';
import { StatCard } from '../../shared/common/StatCard';

import { Button, Card, Spinner, Tabs } from '../../shared/ui/index';

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Tasks() {
  const taskMutations = useTaskMutations();
  // Raw data
  const query = useTasksQuery();
  const tasks = query.isPending ? null : (query.data ?? EMPTY_TASKS);
  const { data: leads = [] } = useLeadsQuery();

  // UI state
  const [tab, setTab] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [toDelete, setToDelete] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ── Data loading ─────────────────────────────────────────────────────────
  const load = () => {
    void query.refetch();
  };

  // ── KPI counts ───────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    if (!tasks) return { total: 0, pending: 0, overdue: 0, completed: 0 };
    return {
      total: tasks.length,
      pending: tasks.filter((t) => t.status === 'Pending').length,
      overdue: tasks.filter(isOverdue).length,
      completed: tasks.filter((t) => t.status === 'Completed').length,
    };
  }, [tasks]);

  // ── Tab-filtered list ─────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    if (!tasks) return [];
    if (tab === 'all') return tasks;
    return tasks.filter((t) => t.status === tab);
  }, [tasks, tab]);

  // ── Group the filtered tasks into timeline buckets ────────────────────────
  const groupedSections = useMemo(() => {
    // Build a map: groupKey → [tasks]
    const map: Record<string, Task[]> = {};
    GROUPS.forEach((g) => (map[g.key] = []));
    filtered.forEach((t) => {
      const key = groupKey(t);
      map[key].push(t);
    });
    // Return only non-empty groups in display order
    return GROUPS.filter((g) => map[g.key].length > 0).map((g) => ({
      ...g,
      tasks: map[g.key],
    }));
  }, [filtered]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setFormOpen(true);
  };

  /** Toggle task: Completed ↔ Pending (In Progress tasks also toggle to Completed). */
  const handleToggle = async (task: Task) => {
    const next = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await taskMutations.update.mutateAsync({ id: task.id, input: { status: next } });
      load();
    } catch (caught) {
      const err = caught instanceof Error ? caught : new Error('Something went wrong');
      toast.error(err?.message ?? 'Could not update task');
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await taskMutations.remove.mutateAsync(toDelete.id);
      toast.success('Task deleted');
      setToDelete(null);
      load();
    } catch (caught) {
      const err = caught instanceof Error ? caught : new Error('Something went wrong');
      toast.error(err?.message ?? 'Could not delete task');
    } finally {
      setDeleting(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Page header */}
      <PageHeader title="Follow-ups" subtitle="Stay on top of every commitment.">
        <Button onClick={openNew}>
          <Plus className="h-4 w-4" /> Add task
        </Button>
      </PageHeader>

      {/* KPI stat cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Total tasks" value={stats.total} icon={CalendarCheck} />
        <StatCard label="Pending" value={stats.pending} icon={Circle} />
        <StatCard label="Overdue" value={stats.overdue} icon={AlertTriangle} />
        <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} accent />
      </div>

      {/* Completion progress bar */}
      {tasks !== null && <ProgressCard completed={stats.completed} total={stats.total} />}

      {/* Status filter tabs + grouped task list */}
      <Card className="overflow-hidden">
        {/* Tabs toolbar */}
        <div className="border-b border-line px-5 py-3">
          <Tabs value={tab} onChange={setTab} tabs={STATUS_TABS} />
        </div>

        {/* Body */}
        {tasks === null ? (
          <div className="flex items-center justify-center py-16">
            <Spinner />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No tasks here"
            description={
              tab === 'all'
                ? 'Add your first follow-up to get started.'
                : `No tasks with status "${tab}".`
            }
            action={
              tab === 'all' ? (
                <Button onClick={openNew}>
                  <Plus className="h-4 w-4" /> Add task
                </Button>
              ) : null
            }
          />
        ) : (
          <div>
            {groupedSections.map((group) => (
              <div key={group.key}>
                <GroupHeader
                  label={group.label}
                  count={group.tasks.length}
                  labelClass={group.labelClass}
                  countClass={group.countClass}
                />
                <div className="divide-y divide-line">
                  {group.tasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onToggle={handleToggle}
                      onEdit={openEdit}
                      onDelete={setToDelete}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Add / Edit dialog */}
      <TaskFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        task={editing}
        leads={leads}
        onSaved={load}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this task?"
        description={`"${toDelete?.title}" will be permanently removed.`}
        confirmLabel="Delete task"
      />
    </div>
  );
}
