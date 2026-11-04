import type { LeadAnalysis, LeadFilters, ReorderItem } from '@crm/contracts';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { FilterQuery } from 'mongoose';
import { Model } from 'mongoose';
import type { CreateLeadDto, UpdateLeadDto } from './lead.dto.js';
import type { LeadEntity } from './lead.schema.js';
@Injectable()
export class LeadRepository {
  constructor(@InjectModel('Lead') private readonly model: Model<LeadEntity>) {}
  async list(owner: string, params: LeadFilters = {}) {
    const filter: FilterQuery<LeadEntity> = { owner };
    for (const key of ['status', 'priority', 'source'] as const)
      if (params[key]) filter[key] = params[key];
    if (params.search) {
      const rx = new RegExp(params.search, 'i');
      filter.$or = [{ name: rx }, { email: rx }, { company: rx }];
    }
    return this.model.find(filter).sort({ order: 1, createdAt: -1 }).exec();
  }
  findById(owner: string, id: string) {
    return this.model.findOne({ _id: id, owner }).exec();
  }
  async create(owner: string, input: CreateLeadDto) {
    const record = await this.model.create({ ...input, owner });
    return this.findById(owner, record._id.toString());
  }
  update(owner: string, id: string, input: UpdateLeadDto) {
    return this.model
      .findOneAndUpdate({ _id: id, owner }, { $set: input }, { new: true, runValidators: true })
      .exec();
  }
  remove(owner: string, id: string) {
    return this.model.findOneAndDelete({ _id: id, owner }).exec();
  }
  async reorder(owner: string, updates: ReorderItem[]) {
    await Promise.all(
      updates.map((item) =>
        this.model
          .updateOne({ _id: item.id, owner }, { $set: { status: item.status, order: item.order } })
          .exec(),
      ),
    );
  }
  async saveAnalysis(owner: string, id: string, analysis: LeadAnalysis) {
    await this.model
      .updateOne(
        { _id: id, owner },
        { $set: { aiSummary: analysis.summary, aiRiskScore: analysis.riskScore } },
      )
      .exec();
  }
}
