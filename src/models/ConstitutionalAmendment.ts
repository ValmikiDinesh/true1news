import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import { LocalizedTextSchema, RequiredLocalizedTextSchema } from "./shared";

export interface IConstitutionalAmendment extends Document {
  amendmentNumber: number;
  slug: string;
  title: { te: string; en: string };
  enactedDate?: Date | null;
  effectiveDate?: Date | null;
  summary: { te: string; en: string };
  keyChanges: { te: string; en: string };
  affectedArticles: string[];
  officialSourceUrl?: string;
  isPublished: boolean;
  createdBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const ConstitutionalAmendmentSchema = new Schema<IConstitutionalAmendment>(
  {
    amendmentNumber: { type: Number, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: RequiredLocalizedTextSchema, required: true },
    enactedDate: { type: Date, default: null },
    effectiveDate: { type: Date, default: null },
    summary: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    keyChanges: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    affectedArticles: [{ type: String }],
    officialSourceUrl: { type: String, default: "" },
    isPublished: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export const ConstitutionalAmendment: Model<IConstitutionalAmendment> =
  mongoose.models.ConstitutionalAmendment ||
  mongoose.model<IConstitutionalAmendment>(
    "ConstitutionalAmendment",
    ConstitutionalAmendmentSchema
  );
