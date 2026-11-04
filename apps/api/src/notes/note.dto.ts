import type { NoteInput, UpdateNoteInput } from '@crm/contracts';
import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
export class CreateNoteDto implements NoteInput {
  @IsString() @IsNotEmpty() content!: string;
  @IsOptional() @IsMongoId() lead?: string | null;
  @IsOptional() @IsMongoId() contact?: string | null;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsBoolean()
  pinned?: boolean;
}
export class UpdateNoteDto
  extends PartialType(CreateNoteDto, { skipNullProperties: false })
  implements UpdateNoteInput {}
