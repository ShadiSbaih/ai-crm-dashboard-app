import type { Note } from '@crm/contracts';
import type { BaseRecord, RelatedRecord } from '../common/serialize.js';
import { recordFields, relation } from '../common/serialize.js';
import type { NoteEntity } from './note.schema.js';
export function toNote(
  record: Omit<NoteEntity, 'lead' | 'contact'> &
    BaseRecord & { lead: RelatedRecord | null; contact: RelatedRecord | null },
): Note {
  return {
    ...recordFields(record),
    content: record.content,
    lead: relation(record.lead),
    contact: relation(record.contact),
    pinned: record.pinned,
  };
}
