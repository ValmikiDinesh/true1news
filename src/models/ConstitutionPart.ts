import mongoose, { Schema, type Document, type Model } from "mongoose";
import { LocalizedTextSchema, RequiredLocalizedTextSchema } from "./shared";

export interface IConstitutionPart extends Document {
  partNumber: string; // e.g., "I", "III", "IVA", "IX"
  slug: string;
  title: { te: string; en: string };
  summary: { te: string; en: string };
  articleRange: string; // e.g., "Articles 12 - 35"
  sortOrder: number;
  isOmitted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ConstitutionPartSchema = new Schema<IConstitutionPart>(
  {
    partNumber: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: RequiredLocalizedTextSchema, required: true },
    summary: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    articleRange: { type: String, default: "" },
    sortOrder: { type: Number, required: true, index: true },
    isOmitted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const ConstitutionPart: Model<IConstitutionPart> =
  mongoose.models.ConstitutionPart ||
  mongoose.model<IConstitutionPart>("ConstitutionPart", ConstitutionPartSchema);
