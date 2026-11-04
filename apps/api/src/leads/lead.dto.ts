import type { LeadInput, LeadSource, LeadStage, Priority, UpdateLeadInput } from '@crm/contracts';
import { LEAD_PRIORITIES, LEAD_SOURCES, LEAD_STAGES } from '@crm/contracts';
import { PartialType } from '@nestjs/mapped-types';
import { IsArray, IsIn, IsNotEmpty, IsNumber, IsString, Min, ValidateIf } from 'class-validator';
export class CreateLeadDto implements LeadInput {
  @IsString() @IsNotEmpty() name!: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsString() email?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsString() phone?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString()
  company?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsIn(LEAD_STAGES)
  status?: LeadStage;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsIn(LEAD_PRIORITIES)
  priority?: Priority;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsIn(LEAD_SOURCES)
  source?: LeadSource;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsNumber()
  @Min(0)
  value?: number;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsString() notes?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
export class UpdateLeadDto
  extends PartialType(CreateLeadDto, { skipNullProperties: false })
  implements UpdateLeadInput {}
