import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { ProvisionStatus, WorkflowStatus } from "@/types";
import { LocalizedTextSchema } from "./shared";

export interface IConstitutionArticleVersion extends Document {
  articleId: Types.ObjectId;
  articleNumber: string;
  version: number;
  title: { te: string; en: string };
  provisionStatus: ProvisionStatus;
  officialEnglishText: string;
  teluguTranslation: string;
  simpleExplanation: { te: string; en: string };
  detailedExplanation: { te: string; en: string };
  status: WorkflowStatus;
  editedBy: Types.ObjectId;
  reviewedBy?: Types.ObjectId | null;
  changeNote: string;
  createdAt: Date;
}

const ConstitutionArticleVersionSchema = new Schema<IConstitutionArticleVersion>(
  {
    articleId: {
      type: Schema.Types.ObjectId,
      ref: "ConstitutionArticle",
      required: true,
      index: true,
    },
    articleNumber: { type: String, required: true },
    version: { type: Number, required: true },
    title: { type: LocalizedTextSchema, required: true },
    provisionStatus: {
      type: String,
      enum: ["operative", "inserted", "omitted", "repealed", "substituted", "amended"],
      required: true,
    },
    officialEnglishText: { type: String, default: "" },
    teluguTranslation: { type: String, default: "" },
    simpleExplanation: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    detailedExplanation: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    status: {
      type: String,
      enum: ["draft", "review", "approved", "published", "scheduled", "archived"],
      required: true,
    },
    editedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    changeNote: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ConstitutionArticleVersionSchema.index({ articleId: 1, version: -1 }, { unique: true });

export const ConstitutionArticleVersion: Model<IConstitutionArticleVersion> =
  mongoose.models.ConstitutionArticleVersion ||
  mongoose.model<IConstitutionArticleVersion>(
    "ConstitutionArticleVersion",
    ConstitutionArticleVersionSchema
  );
