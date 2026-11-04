import type { LeadFilters, User } from '@crm/contracts';
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.js';
import { CreateLeadDto, UpdateLeadDto } from './lead.dto.js';
import { LeadService } from './lead.service.js';
import { ReorderDto } from './reorder.dto.js';
@Controller('leads')
export class LeadController {
  constructor(private readonly service: LeadService) {}
  @Get() async list(@CurrentUser() user: User, @Query() filters: LeadFilters) {
    const data = await this.service.list(user.id, filters);
    return { data, meta: { count: data.length } };
  }
  @Patch('reorder') async reorder(@CurrentUser() user: User, @Body() input: ReorderDto) {
    await this.service.reorder(user.id, input.updates);
    return { data: null };
  }
  @Get(':id') async get(@CurrentUser() user: User, @Param('id') id: string) {
    return { data: await this.service.get(user.id, id) };
  }
  @Post() async create(@CurrentUser() user: User, @Body() input: CreateLeadDto) {
    return { data: await this.service.create(user.id, input) };
  }
  @Patch(':id') async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() input: UpdateLeadDto,
  ) {
    return { data: await this.service.update(user.id, id, input) };
  }
  @Delete(':id') @HttpCode(204) async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.service.remove(user.id, id);
  }
}
