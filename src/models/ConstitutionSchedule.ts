import mongoose, { Schema, type Document, type Model } from "mongoose";
import { LocalizedTextSchema, RequiredLocalizedTextSchema } from "./shared";

export interface IConstitutionSchedule extends Document {
  scheduleNumber: number;
  slug: string;
  title: { te: string; en: string };
  summary: { te: string; en: string };
  details: { te: string; en: string };
  relatedArticles: string[];
  addedByAmendment?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ConstitutionScheduleSchema = new Schema<IConstitutionSchedule>(
  {
    scheduleNumber: { type: Number, required: true, unique: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: RequiredLocalizedTextSchema, required: true },
    summary: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    details: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    relatedArticles: [{ type: String }],
    addedByAmendment: { type: String, default: "" },
  },
  { timestamps: true }
);

export const ConstitutionSchedule: Model<IConstitutionSchedule> =
  mongoose.models.ConstitutionSchedule ||
  mongoose.model<IConstitutionSchedule>(
    "ConstitutionSchedule",
    ConstitutionScheduleSchema
  );
