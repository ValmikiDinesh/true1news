import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import { LocalizedTextSchema, RequiredLocalizedTextSchema } from "./shared";

export interface ICourtJudgment extends Document {
  slug: string;
  caseName: { te: string; en: string };
  citation: string;
  court: string;
  decisionDate?: Date | null;
  bench?: string;
  summary: { te: string; en: string };
  keyPrinciples: { te: string; en: string };
  relatedArticles: string[];
  sourceUrl?: string;
  isLandmark: boolean;
  isPublished: boolean;
  createdBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const CourtJudgmentSchema = new Schema<ICourtJudgment>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    caseName: { type: RequiredLocalizedTextSchema, required: true },
    citation: { type: String, trim: true, default: "" },
    court: { type: String, trim: true, default: "Supreme Court of India" },
    decisionDate: { type: Date, default: null },
    bench: { type: String, default: "" },
    summary: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    keyPrinciples: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    relatedArticles: [{ type: String }],
    sourceUrl: { type: String, default: "" },
    isLandmark: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export const CourtJudgment: Model<ICourtJudgment> =
  mongoose.models.CourtJudgment ||
  mongoose.model<ICourtJudgment>("CourtJudgment", CourtJudgmentSchema);
