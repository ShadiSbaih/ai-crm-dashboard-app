import type { ContactFilters } from '@crm/contracts';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { FilterQuery } from 'mongoose';
import { Model } from 'mongoose';
import type { CreateContactDto, UpdateContactDto } from './contact.dto.js';
import type { ContactEntity } from './contact.schema.js';
@Injectable()
export class ContactRepository {
  constructor(@InjectModel('Contact') private readonly model: Model<ContactEntity>) {}
  async list(owner: string, params: ContactFilters = {}) {
    const filter: FilterQuery<ContactEntity> = { owner };
    if (params.tag) filter.tags = params.tag;
    if (params.search) {
      const rx = new RegExp(params.search, 'i');
      filter.$or = [{ name: rx }, { email: rx }, { company: rx }];
    }
    return this.model.find(filter).sort({ favorite: -1, name: 1 }).exec();
  }
  findById(owner: string, id: string) {
    return this.model.findOne({ _id: id, owner }).exec();
  }
  async create(owner: string, input: CreateContactDto) {
    const record = await this.model.create({ ...input, owner });
    return this.findById(owner, record._id.toString());
  }
  update(owner: string, id: string, input: UpdateContactDto) {
    return this.model
      .findOneAndUpdate({ _id: id, owner }, { $set: input }, { new: true, runValidators: true })
      .exec();
  }
  remove(owner: string, id: string) {
    return this.model.findOneAndDelete({ _id: id, owner }).exec();
  }
  async count(owner: string) {
    return this.model.countDocuments({ owner }).exec();
  }
}
