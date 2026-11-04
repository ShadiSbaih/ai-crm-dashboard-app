import type { NoteFilters } from '@crm/contracts';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { FilterQuery } from 'mongoose';
import { Model } from 'mongoose';
import type { RelatedRecord } from '../common/serialize.js';
import type { CreateNoteDto, UpdateNoteDto } from './note.dto.js';
import type { NoteEntity } from './note.schema.js';
@Injectable()
export class NoteRepository {
  constructor(@InjectModel('Note') private readonly model: Model<NoteEntity>) {}
  async list(owner: string, params: NoteFilters = {}) {
    const filter: FilterQuery<NoteEntity> = { owner };
    for (const key of ['lead', 'contact'] as const) if (params[key]) filter[key] = params[key];
    if (params.search) filter.content = new RegExp(params.search, 'i');
    return this.model
      .find(filter)
      .sort({ pinned: -1, createdAt: -1 })
      .populate<{ lead: RelatedRecord | null }>('lead', 'name company')
      .populate<{ contact: RelatedRecord | null }>('contact', 'name company')
      .exec();
  }
  findById(owner: string, id: string) {
    return this.model
      .findOne({ _id: id, owner })
      .populate<{ lead: RelatedRecord | null }>('lead', 'name company')
      .populate<{ contact: RelatedRecord | null }>('contact', 'name company')
      .exec();
  }
  async create(owner: string, input: CreateNoteDto) {
    const record = await this.model.create({ ...input, owner });
    return this.findById(owner, record._id.toString());
  }
  update(owner: string, id: string, input: UpdateNoteDto) {
    return this.model
      .findOneAndUpdate({ _id: id, owner }, { $set: input }, { new: true, runValidators: true })
      .populate<{ lead: RelatedRecord | null }>('lead', 'name company')
      .populate<{ contact: RelatedRecord | null }>('contact', 'name company')
      .exec();
  }
  remove(owner: string, id: string) {
    return this.model.findOneAndDelete({ _id: id, owner }).exec();
  }
}
