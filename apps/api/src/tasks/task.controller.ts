import type { TaskFilters, User } from '@crm/contracts';
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.js';
import { CreateTaskDto, UpdateTaskDto } from './task.dto.js';
import { TaskService } from './task.service.js';

@Controller('tasks')
export class TaskController {
  constructor(private readonly service: TaskService) {}
  @Get() async list(@CurrentUser() user: User, @Query() filters: TaskFilters) {
    const data = await this.service.list(user.id, filters);
    return { data, meta: { count: data.length } };
  }

  @Post() async create(@CurrentUser() user: User, @Body() input: CreateTaskDto) {
    return { data: await this.service.create(user.id, input) };
  }
  @Patch(':id') async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() input: UpdateTaskDto,
  ) {
    return { data: await this.service.update(user.id, id, input) };
  }
  @Delete(':id') @HttpCode(204) async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.service.remove(user.id, id);
  }
}
