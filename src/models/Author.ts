import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import { LocalizedTextSchema } from "./shared";

export interface IAuthor extends Document {
  name: { te: string; en: string };
  slug: string;
  designation: { te: string; en: string };
  bio: { te: string; en: string };
  avatarUrl?: string;
  email?: string;
  userId?: Types.ObjectId | null;
  isAdvocate: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AuthorSchema = new Schema<IAuthor>(
  {
    name: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    designation: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    bio: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    avatarUrl: { type: String, default: "" },
    email: { type: String, trim: true, lowercase: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    isAdvocate: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Author: Model<IAuthor> =
  mongoose.models.Author || mongoose.model<IAuthor>("Author", AuthorSchema);
