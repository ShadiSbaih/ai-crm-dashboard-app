import type { ContactInput, UpdateContactInput } from '@crm/contracts';
import { PartialType } from '@nestjs/mapped-types';
import { IsArray, IsBoolean, IsNotEmpty, IsString, ValidateIf } from 'class-validator';
export class CreateContactDto implements ContactInput {
  @IsString() @IsNotEmpty() name!: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsString() email?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsString() phone?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString()
  company?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsString() title?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined) @IsString() notes?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsBoolean()
  favorite?: boolean;
}
export class UpdateContactDto
  extends PartialType(CreateContactDto, { skipNullProperties: false })
  implements UpdateContactInput {}
