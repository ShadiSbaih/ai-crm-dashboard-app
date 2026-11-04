import type { Lead } from '@crm/contracts';
import type { BaseRecord } from '../common/serialize.js';
import { recordFields } from '../common/serialize.js';
import type { LeadEntity } from './lead.schema.js';
export function toLead(record: LeadEntity & BaseRecord): Lead {
  return {
    ...recordFields(record),
    name: record.name,
    email: record.email,
    phone: record.phone,
    company: record.company,
    status: record.status,
    priority: record.priority,
    source: record.source,
    value: record.value,
    notes: record.notes,
    tags: record.tags,
    aiSummary: record.aiSummary,
    aiRiskScore: record.aiRiskScore,
    order: record.order,
  };
}
