import type { NoteFilters } from '@crm/contracts';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateNoteDto, UpdateNoteDto } from './note.dto.js';
import { NoteRepository } from './note.repository.js';
import { toNote } from './note.serialize.js';
@Injectable()
export class NoteService {
  constructor(private readonly repository: NoteRepository) {}
  async list(owner: string, filters: NoteFilters = {}) {
    return (await this.repository.list(owner, filters)).map(toNote);
  }
  async get(owner: string, id: string) {
    const record = await this.repository.findById(owner, id);
    if (!record) throw new NotFoundException('Note not found');
    return toNote(record);
  }
  async create(owner: string, input: CreateNoteDto) {
    const record = await this.repository.create(owner, input);
    if (!record) throw new NotFoundException('Note not found');
    return toNote(record);
  }
  async update(owner: string, id: string, input: UpdateNoteDto) {
    const updates = input;
    const record = await this.repository.update(owner, id, updates);
    if (!record) throw new NotFoundException('Note not found');
    return toNote(record);
  }
  async remove(owner: string, id: string) {
    if (!(await this.repository.remove(owner, id))) throw new NotFoundException('Note not found');
  }
}
