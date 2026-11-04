import type { ContactFilters, User } from '@crm/contracts';
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.js';
import { CreateContactDto, UpdateContactDto } from './contact.dto.js';
import { ContactService } from './contact.service.js';

@Controller('contacts')
export class ContactController {
  constructor(private readonly service: ContactService) {}
  @Get() async list(@CurrentUser() user: User, @Query() filters: ContactFilters) {
    const data = await this.service.list(user.id, filters);
    return { data, meta: { count: data.length } };
  }

  @Get(':id') async get(@CurrentUser() user: User, @Param('id') id: string) {
    return { data: await this.service.get(user.id, id) };
  }
  @Post() async create(@CurrentUser() user: User, @Body() input: CreateContactDto) {
    return { data: await this.service.create(user.id, input) };
  }
  @Patch(':id') async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() input: UpdateContactDto,
  ) {
    return { data: await this.service.update(user.id, id, input) };
  }
  @Delete(':id') @HttpCode(204) async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.service.remove(user.id, id);
  }
}
