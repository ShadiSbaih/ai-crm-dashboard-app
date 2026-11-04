import type { Task } from '@crm/contracts';
import type { BaseRecord, RelatedRecord } from '../common/serialize.js';
import { recordFields, relation } from '../common/serialize.js';
import type { TaskEntity } from './task.schema.js';
export function toTask(
  record: Omit<TaskEntity, 'relatedLead' | 'relatedContact'> &
    BaseRecord & { relatedLead: RelatedRecord | null; relatedContact: RelatedRecord | null },
): Task {
  return {
    ...recordFields(record),
    title: record.title,
    description: record.description,
    dueDate: record.dueDate?.toISOString() ?? null,
    status: record.status,
    priority: record.priority,
    relatedLead: relation(record.relatedLead),
    relatedContact: relation(record.relatedContact),
    completedAt: record.completedAt?.toISOString() ?? null,
  };
}
