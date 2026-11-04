import type {
  EmailInput,
  InlineLead,
  InsightsInput,
  LeadReference,
  LeadSource,
  LeadStage,
  PipelineStats,
  Priority,
} from '@crm/contracts';
import { LEAD_PRIORITIES, LEAD_SOURCES, LEAD_STAGES } from '@crm/contracts';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsMongoId,
  IsNumber,
  IsObject,
  IsString,
  Min,
  ValidateBy,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
class InlineLeadDto implements InlineLead {
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsString() name?: string;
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
export class LeadReferenceDto implements LeadReference {
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsMongoId()
  leadId?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => InlineLeadDto)
  lead?: InlineLeadDto;
}
export class EmailDto extends LeadReferenceDto implements EmailInput {
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString()
  purpose?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsString() tone?: string;
}
class PipelineStatsDto implements PipelineStats {
  @IsInt() @Min(0) totalLeads!: number;
  @IsNumber() @Min(0) totalPipelineValue!: number;
  @IsNumber() winRate!: number;
  @IsObject()
  @ValidateBy({
    name: 'stageCounts',
    validator: {
      validate(value: unknown) {
        return (
          value !== null &&
          typeof value === 'object' &&
          Object.values(value).every(
            (stage: unknown) =>
              stage !== null &&
              typeof stage === 'object' &&
              'count' in stage &&
              'value' in stage &&
              Object.keys(stage).every((key) => key === 'count' || key === 'value') &&
              typeof stage.count === 'number' &&
              Number.isInteger(stage.count) &&
              stage.count >= 0 &&
              typeof stage.value === 'number' &&
              Number.isFinite(stage.value),
          )
        );
      },
    },
  })
  stages!: PipelineStats['stages'];
}
export class InsightsDto implements InsightsInput {
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => PipelineStatsDto)
  stats?: PipelineStatsDto;
}
