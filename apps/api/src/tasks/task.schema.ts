import type { Priority, TaskStatus } from '@crm/contracts';
import { LEAD_PRIORITIES, TASK_STATUSES } from '@crm/contracts';
import type { Types } from 'mongoose';
import mongoose from 'mongoose';
export interface TaskEntity {
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  title: string;
  description: string;
  dueDate: Date | null;
  status: TaskStatus;
  priority: Priority;
  relatedLead: Types.ObjectId | null;
  relatedContact: Types.ObjectId | null;
  completedAt: Date | null;
}

const taskSchema = new mongoose.Schema<TaskEntity>(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: [true, 'Task title is required'], trim: true },
    description: { type: String, default: '' },
    dueDate: { type: Date, default: null },
    status: { type: String, enum: TASK_STATUSES, default: 'Pending', index: true },
    priority: { type: String, enum: LEAD_PRIORITIES, default: 'Medium' },
    relatedLead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', default: null },
    relatedContact: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true, strictQuery: true },
);

export const TaskSchema = taskSchema;
