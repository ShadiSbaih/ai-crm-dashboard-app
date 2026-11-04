import type { LeadAnalysis, LeadFilters, ReorderItem } from '@crm/contracts';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateLeadDto, UpdateLeadDto } from './lead.dto.js';
import { LeadRepository } from './lead.repository.js';
import { toLead } from './lead.serialize.js';
@Injectable()
export class LeadService {
  constructor(private readonly repository: LeadRepository) {}
  async list(owner: string, filters: LeadFilters = {}) {
    return (await this.repository.list(owner, filters)).map(toLead);
  }
  async get(owner: string, id: string) {
    const record = await this.repository.findById(owner, id);
    if (!record) throw new NotFoundException('Lead not found');
    return toLead(record);
  }
  async create(owner: string, input: CreateLeadDto) {
    const record = await this.repository.create(owner, input);
    if (!record) throw new NotFoundException('Lead not found');
    return toLead(record);
  }
  async update(owner: string, id: string, input: UpdateLeadDto) {
    const updates = input;
    const record = await this.repository.update(owner, id, updates);
    if (!record) throw new NotFoundException('Lead not found');
    return toLead(record);
  }
  async remove(owner: string, id: string) {
    if (!(await this.repository.remove(owner, id))) throw new NotFoundException('Lead not found');
  }
  async reorder(owner: string, updates: ReorderItem[]) {
    await this.repository.reorder(owner, updates);
  }
  async saveAnalysis(owner: string, id: string, analysis: LeadAnalysis) {
    await this.repository.saveAnalysis(owner, id, analysis);
  }
}
