import type { Types } from 'mongoose';
export interface BaseRecord {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
export function recordFields(record: BaseRecord) {
  return {
    id: record._id.toString(),
    owner: record.owner.toString(),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}
export interface RelatedRecord {
  _id: Types.ObjectId;
  name: string;
  company: string;
}
export function relation(record: RelatedRecord | null) {
  return record ? { id: record._id.toString(), name: record.name, company: record.company } : null;
}
