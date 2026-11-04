import type { Types } from 'mongoose';
import mongoose from 'mongoose';
export interface ContactEntity {
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  name: string;
  email: string;
  phone: string;
  company: string;
  title: string;
  tags: string[];
  notes: string;
  favorite: boolean;
}

const contactSchema = new mongoose.Schema<ContactEntity>(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: { type: String, required: [true, 'Contact name is required'], trim: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    company: { type: String, trim: true, default: '' },
    title: { type: String, trim: true, default: '' },
    tags: [{ type: String, trim: true }],
    notes: { type: String, default: '' },
    favorite: { type: Boolean, default: false },
  },
  { timestamps: true, strictQuery: true },
);

contactSchema.index({ name: 'text', email: 'text', company: 'text' });

export const ContactSchema = contactSchema;
