import type { Lead, Task, TaskInput } from '@crm/contracts';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TASK_PRIORITIES, TASK_STATUSES } from '../../../shared/lib/constants';
import { dateInputValue } from '../../../shared/lib/format';
import { Button, Dialog, Field, Input, Select, Textarea } from '../../../shared/ui/index';
import { useTaskMutations } from '../hooks';
export function TaskFormDialog({
  open,
  onClose,
  task,
  leads,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  leads: Lead[];
  onSaved: () => void;
}) {
  const taskMutations = useTaskMutations();
  const isEdit = Boolean(task);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskInput>();

  // Reset form whenever the dialog opens or the target task changes.
  useEffect(() => {
    if (open) {
      reset(
        task
          ? {
              title: task.title ?? '',
              description: task.description ?? '',
              dueDate: dateInputValue(task.dueDate),
              status: task.status ?? 'Pending',
              priority: task.priority ?? 'Medium',
              relatedLead: task.relatedLead?.id ?? '',
            }
          : {
              title: '',
              description: '',
              dueDate: '',
              status: 'Pending',
              priority: 'Medium',
              relatedLead: '',
            },
      );
    }
  }, [open, task, reset]);

  const onSubmit = async (values: TaskInput) => {
    const payload = {
      title: values.title.trim(),
      description: values.description?.trim() || undefined,
      dueDate: values.dueDate || undefined,
      status: values.status,
      priority: values.priority,
      relatedLead: values.relatedLead || null,
    };
    try {
      if (task) {
        await taskMutations.update.mutateAsync({ id: task.id, input: payload });
        toast.success('Task updated');
      } else {
        await taskMutations.create.mutateAsync(payload);
        toast.success('Task created');
      }
      onSaved();
      onClose();
    } catch (caught) {
      const err = caught instanceof Error ? caught : new Error('Something went wrong');
      toast.error(err?.message ?? 'Something went wrong');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit task' : 'New task'}
      description={isEdit ? 'Update the details below.' : 'Fill in the details to create a task.'}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Title */}
        <Field label="Title" error={errors.title?.message}>
          <Input
            placeholder="e.g. Follow up with Acme Corp"
            {...register('title', { required: 'Title is required' })}
          />
        </Field>

        {/* Description */}
        <Field label="Description">
          <Textarea rows={3} placeholder="Optional notes…" {...register('description')} />
        </Field>

        {/* Due date + Priority */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Due date">
            <Input type="date" {...register('dueDate')} />
          </Field>
          <Field label="Priority">
            <Select {...register('priority')}>
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        {/* Status */}
        <Field label="Status">
          <Select {...register('status')}>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>

        {/* Linked lead */}
        <Field label="Linked lead">
          <Select {...register('relatedLead')}>
            <option value="">No linked lead</option>
            {leads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
                {l.company ? ` — ${l.company}` : ''}
              </option>
            ))}
          </Select>
        </Field>

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
