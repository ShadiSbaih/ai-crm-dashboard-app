import type { TaskFilters } from '@crm/contracts';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateTaskDto, UpdateTaskDto } from './task.dto.js';
import { TaskRepository } from './task.repository.js';
import { toTask } from './task.serialize.js';
@Injectable()
export class TaskService {
  constructor(private readonly repository: TaskRepository) {}
  async list(owner: string, filters: TaskFilters = {}) {
    return (await this.repository.list(owner, filters)).map(toTask);
  }
  async get(owner: string, id: string) {
    const record = await this.repository.findById(owner, id);
    if (!record) throw new NotFoundException('Task not found');
    return toTask(record);
  }
  async create(owner: string, input: CreateTaskDto) {
    const record = await this.repository.create(owner, input);
    if (!record) throw new NotFoundException('Task not found');
    return toTask(record);
  }
  async update(owner: string, id: string, input: UpdateTaskDto) {
    const updates = {
      ...input,
      ...(input.status === 'Completed'
        ? { completedAt: new Date() }
        : input.status
          ? { completedAt: null }
          : {}),
    };
    const record = await this.repository.update(owner, id, updates);
    if (!record) throw new NotFoundException('Task not found');
    return toTask(record);
  }
  async remove(owner: string, id: string) {
    if (!(await this.repository.remove(owner, id))) throw new NotFoundException('Task not found');
  }
  countOpen(owner: string) {
    return this.repository.countOpen(owner);
  }
}
