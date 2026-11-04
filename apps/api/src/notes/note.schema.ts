import type { Types } from 'mongoose';
import mongoose from 'mongoose';
export interface NoteEntity {
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  content: string;
  lead: Types.ObjectId | null;
  contact: Types.ObjectId | null;
  pinned: boolean;
}

const noteSchema = new mongoose.Schema<NoteEntity>(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: { type: String, required: [true, 'Note content is required'] },
    lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', default: null },
    contact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      default: null,
    },
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true, strictQuery: true },
);

export const NoteSchema = noteSchema;
