import type { Priority, TaskInput, TaskStatus, UpdateTaskInput } from '@crm/contracts';
import { LEAD_PRIORITIES, TASK_STATUSES } from '@crm/contracts';
import { PartialType } from '@nestjs/mapped-types';
import {
  IsDateString,
  IsIn,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
export class CreateTaskDto implements TaskInput {
  @IsString() @IsNotEmpty() title!: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString()
  description?: string;
  @IsOptional() @IsDateString() dueDate?: string | null;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsIn(TASK_STATUSES)
  status?: TaskStatus;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsIn(LEAD_PRIORITIES)
  priority?: Priority;
  @IsOptional() @IsMongoId() relatedLead?: string | null;
  @IsOptional() @IsMongoId() relatedContact?: string | null;
}
export class UpdateTaskDto
  extends PartialType(CreateTaskDto, { skipNullProperties: false })
  implements UpdateTaskInput {}
