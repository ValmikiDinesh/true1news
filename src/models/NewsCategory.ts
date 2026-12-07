import mongoose, { Schema, type Document, type Model } from "mongoose";
import { LocalizedTextSchema, RequiredLocalizedTextSchema } from "./shared";

export interface INewsCategory extends Document {
  slug: string;
  name: { te: string; en: string };
  description: { te: string; en: string };
  order: number;
  isActive: boolean;
  showInNav: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NewsCategorySchema = new Schema<INewsCategory>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: RequiredLocalizedTextSchema, required: true },
    description: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    order: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
    showInNav: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const NewsCategory: Model<INewsCategory> =
  mongoose.models.NewsCategory ||
  mongoose.model<INewsCategory>("NewsCategory", NewsCategorySchema);
