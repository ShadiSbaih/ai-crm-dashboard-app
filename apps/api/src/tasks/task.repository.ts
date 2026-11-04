import type { TaskFilters } from '@crm/contracts';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { FilterQuery } from 'mongoose';
import { Model } from 'mongoose';
import type { RelatedRecord } from '../common/serialize.js';
import type { CreateTaskDto, UpdateTaskDto } from './task.dto.js';
import type { TaskEntity } from './task.schema.js';
@Injectable()
export class TaskRepository {
  constructor(@InjectModel('Task') private readonly model: Model<TaskEntity>) {}
  async list(owner: string, params: TaskFilters = {}) {
    const filter: FilterQuery<TaskEntity> = { owner };
    for (const key of ['status', 'priority', 'relatedLead'] as const)
      if (params[key]) filter[key] = params[key];
    return this.model
      .find(filter)
      .sort({ status: 1, dueDate: 1, createdAt: -1 })
      .populate<{ relatedLead: RelatedRecord | null }>('relatedLead', 'name company')
      .populate<{ relatedContact: RelatedRecord | null }>('relatedContact', 'name company')
      .exec();
  }
  findById(owner: string, id: string) {
    return this.model
      .findOne({ _id: id, owner })
      .populate<{ relatedLead: RelatedRecord | null }>('relatedLead', 'name company')
      .populate<{ relatedContact: RelatedRecord | null }>('relatedContact', 'name company')
      .exec();
  }
  async create(owner: string, input: CreateTaskDto) {
    const record = await this.model.create({ ...input, owner });
    return this.findById(owner, record._id.toString());
  }
  update(owner: string, id: string, input: UpdateTaskDto & { completedAt?: Date | null }) {
    return this.model
      .findOneAndUpdate({ _id: id, owner }, { $set: input }, { new: true, runValidators: true })
      .populate<{ relatedLead: RelatedRecord | null }>('relatedLead', 'name company')
      .populate<{ relatedContact: RelatedRecord | null }>('relatedContact', 'name company')
      .exec();
  }
  remove(owner: string, id: string) {
    return this.model.findOneAndDelete({ _id: id, owner }).exec();
  }
  async countOpen(owner: string) {
    return this.model.countDocuments({ owner, status: { $ne: 'Completed' } }).exec();
  }
}
