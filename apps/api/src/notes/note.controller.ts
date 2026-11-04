import type { NoteFilters, User } from '@crm/contracts';
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.js';
import { CreateNoteDto, UpdateNoteDto } from './note.dto.js';
import { NoteService } from './note.service.js';

@Controller('notes')
export class NoteController {
  constructor(private readonly service: NoteService) {}
  @Get() async list(@CurrentUser() user: User, @Query() filters: NoteFilters) {
    const data = await this.service.list(user.id, filters);
    return { data, meta: { count: data.length } };
  }

  @Post() async create(@CurrentUser() user: User, @Body() input: CreateNoteDto) {
    return { data: await this.service.create(user.id, input) };
  }
  @Patch(':id') async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() input: UpdateNoteDto,
  ) {
    return { data: await this.service.update(user.id, id, input) };
  }
  @Delete(':id') @HttpCode(204) async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.service.remove(user.id, id);
  }
}
