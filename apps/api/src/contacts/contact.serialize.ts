import type { Contact } from '@crm/contracts';
import type { BaseRecord } from '../common/serialize.js';
import { recordFields } from '../common/serialize.js';
import type { ContactEntity } from './contact.schema.js';
export function toContact(record: ContactEntity & BaseRecord): Contact {
  return {
    ...recordFields(record),
    name: record.name,
    email: record.email,
    phone: record.phone,
    company: record.company,
    title: record.title,
    tags: record.tags,
    notes: record.notes,
    favorite: record.favorite,
  };
}
