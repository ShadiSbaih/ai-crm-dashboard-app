import type { ContactFilters } from '@crm/contracts';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateContactDto, UpdateContactDto } from './contact.dto.js';
import { ContactRepository } from './contact.repository.js';
import { toContact } from './contact.serialize.js';
@Injectable()
export class ContactService {
  constructor(private readonly repository: ContactRepository) {}
  async list(owner: string, filters: ContactFilters = {}) {
    return (await this.repository.list(owner, filters)).map(toContact);
  }
  async get(owner: string, id: string) {
    const record = await this.repository.findById(owner, id);
    if (!record) throw new NotFoundException('Contact not found');
    return toContact(record);
  }
  async create(owner: string, input: CreateContactDto) {
    const record = await this.repository.create(owner, input);
    if (!record) throw new NotFoundException('Contact not found');
    return toContact(record);
  }
  async update(owner: string, id: string, input: UpdateContactDto) {
    const updates = input;
    const record = await this.repository.update(owner, id, updates);
    if (!record) throw new NotFoundException('Contact not found');
    return toContact(record);
  }
  async remove(owner: string, id: string) {
    if (!(await this.repository.remove(owner, id)))
      throw new NotFoundException('Contact not found');
  }
  count(owner: string) {
    return this.repository.count(owner);
  }
}
