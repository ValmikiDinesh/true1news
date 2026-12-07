import mongoose, { Schema, type Document, type Model } from "mongoose";
import { LocalizedTextSchema } from "./shared";

export interface ITag extends Document {
  slug: string;
  name: { te: string; en: string };
  createdAt: Date;
  updatedAt: Date;
}

const TagSchema = new Schema<ITag>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: LocalizedTextSchema, required: true },
  },
  { timestamps: true }
);

export const Tag: Model<ITag> =
  mongoose.models.Tag || mongoose.model<ITag>("Tag", TagSchema);
