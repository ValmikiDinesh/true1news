import mongoose, { Schema, type Document, type Model } from "mongoose";
import { LocalizedTextSchema } from "./shared";

export interface ILegalSource extends Document {
  title: { te: string; en: string };
  authority: string;
  citation?: string;
  url?: string;
  sourceType: "constitution" | "statute" | "judgment" | "gazette" | "government_portal" | "other";
  createdAt: Date;
  updatedAt: Date;
}

const LegalSourceSchema = new Schema<ILegalSource>(
  {
    title: { type: LocalizedTextSchema, required: true },
    authority: { type: String, required: true, trim: true },
    citation: { type: String, default: "" },
    url: { type: String, default: "" },
    sourceType: {
      type: String,
      enum: ["constitution", "statute", "judgment", "gazette", "government_portal", "other"],
      default: "other",
    },
  },
  { timestamps: true }
);

export const LegalSource: Model<ILegalSource> =
  mongoose.models.LegalSource ||
  mongoose.model<ILegalSource>("LegalSource", LegalSourceSchema);
