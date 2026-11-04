import type { LeadStage, ReorderInput, ReorderItem } from '@crm/contracts';
import { LEAD_STAGES } from '@crm/contracts';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsMongoId, Min, ValidateNested } from 'class-validator';
class ReorderItemDto implements ReorderItem {
  @IsMongoId() id!: string;
  @IsIn(LEAD_STAGES) status!: LeadStage;
  @IsInt() @Min(0) order!: number;
}
export class ReorderDto implements ReorderInput {
  @IsArray() @ValidateNested({ each: true }) @Type(() => ReorderItemDto) updates!: ReorderItemDto[];
}
