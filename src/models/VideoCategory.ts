import mongoose, { Schema, type Document, type Model } from "mongoose";
import { LocalizedTextSchema, RequiredLocalizedTextSchema } from "./shared";

export interface IVideoCategory extends Document {
  slug: string;
  name: { te: string; en: string };
  description: { te: string; en: string };
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const VideoCategorySchema = new Schema<IVideoCategory>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: RequiredLocalizedTextSchema, required: true },
    description: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const VideoCategory: Model<IVideoCategory> =
  mongoose.models.VideoCategory ||
  mongoose.model<IVideoCategory>("VideoCategory", VideoCategorySchema);
