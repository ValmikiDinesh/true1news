import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { ProvisionStatus, WorkflowStatus } from "@/types";
import { LocalizedTextSchema, RequiredLocalizedTextSchema } from "./shared";

export interface IConstitutionClause {
  label: string; // e.g., "(1)", "(1A)", "(a)"
  officialText: string;
  teluguTranslation: string;
  explanationTe: string;
  explanationEn: string;
  provisionStatus: ProvisionStatus;
}

export interface IConstitutionArticle extends Document {
  articleNumber: string; // e.g. "21", "21A", "370", "395"
  sortOrder: number;
  slug: string;
  part?: Types.ObjectId | null;
  partNumber: string;
  title: { te: string; en: string };
  provisionStatus: ProvisionStatus;
  historicalNote: { te: string; en: string };
  officialEnglishText: string;
  teluguTranslation: string;
  simpleExplanation: { te: string; en: string };
  detailedExplanation: { te: string; en: string };
  clauses: IConstitutionClause[];
  relatedArticles: string[];
  relevantAmendments: Types.ObjectId[];
  importantJudgments: Types.ObjectId[];
  relatedVideos: Types.ObjectId[];
  officialSources: Types.ObjectId[];
  sourceCitations: string[];
  lastVerifiedDate?: Date | null;
  status: WorkflowStatus;
  version: number;
  createdBy: Types.ObjectId;
  reviewedBy?: Types.ObjectId | null;
  approvedBy?: Types.ObjectId | null;
  publishedAt?: Date | null;
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ClauseSchema = new Schema<IConstitutionClause>(
  {
    label: { type: String, required: true, trim: true },
    officialText: { type: String, default: "" },
    teluguTranslation: { type: String, default: "" },
    explanationTe: { type: String, default: "" },
    explanationEn: { type: String, default: "" },
    provisionStatus: {
      type: String,
      enum: ["operative", "inserted", "omitted", "repealed", "substituted", "amended"],
      default: "operative",
    },
  },
  { _id: false }
);

const ConstitutionArticleSchema = new Schema<IConstitutionArticle>(
  {
    articleNumber: { type: String, required: true, unique: true, trim: true },
    sortOrder: { type: Number, required: true, index: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    part: { type: Schema.Types.ObjectId, ref: "ConstitutionPart", default: null },
    partNumber: { type: String, default: "", index: true },
    title: { type: RequiredLocalizedTextSchema, required: true },
    provisionStatus: {
      type: String,
      enum: ["operative", "inserted", "omitted", "repealed", "substituted", "amended"],
      default: "operative",
      index: true,
    },
    historicalNote: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    officialEnglishText: { type: String, default: "" },
    teluguTranslation: { type: String, default: "" },
    simpleExplanation: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    detailedExplanation: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    clauses: [ClauseSchema],
    relatedArticles: [{ type: String }],
    relevantAmendments: [{ type: Schema.Types.ObjectId, ref: "ConstitutionalAmendment" }],
    importantJudgments: [{ type: Schema.Types.ObjectId, ref: "CourtJudgment" }],
    relatedVideos: [{ type: Schema.Types.ObjectId, ref: "Video" }],
    officialSources: [{ type: Schema.Types.ObjectId, ref: "LegalSource" }],
    sourceCitations: [{ type: String }],
    lastVerifiedDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ["draft", "review", "approved", "published", "scheduled", "archived"],
      default: "draft",
      index: true,
    },
    version: { type: Number, default: 1 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    publishedAt: { type: Date, default: null },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ConstitutionArticleSchema.index({
  articleNumber: "text",
  "title.te": "text",
  "title.en": "text",
  officialEnglishText: "text",
  teluguTranslation: "text",
  "simpleExplanation.te": "text",
  "simpleExplanation.en": "text",
});

export const ConstitutionArticle: Model<IConstitutionArticle> =
  mongoose.models.ConstitutionArticle ||
  mongoose.model<IConstitutionArticle>(
    "ConstitutionArticle",
    ConstitutionArticleSchema
  );
