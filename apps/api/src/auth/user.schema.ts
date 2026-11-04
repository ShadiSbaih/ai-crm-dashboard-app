import { Schema } from 'mongoose';
export interface UserEntity {
  name: string;
  email: string;
  password: string;
  role: 'owner' | 'member';
  company: string;
  avatar: string;
  createdAt: Date;
  updatedAt: Date;
}
export const UserSchema = new Schema<UserEntity>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^\S+@\S+\.\S+$/,
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['owner', 'member'], default: 'owner' },
    company: { type: String, trim: true, default: '' },
    avatar: { type: String, default: '' },
  },
  { timestamps: true, strictQuery: true, collection: 'users' },
);
