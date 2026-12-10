import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { WorkflowStatus } from "@/types";
import { LocalizedTextSchema } from "./shared";

export interface ILegalArticle extends Document {
  slug: string;
  topicSlug: string;
  title: { te: string; en: string };
  summary: { te: string; en: string };
  content: { te: string; en: string };
  featuredImage?: {
    url: string;
    altTe?: string;
    altEn?: string;
    publicId?: string;
  };
  youtubeUrl?: string;
  youtubeVideoId?: string;
  author?: Types.ObjectId | null;
  authorName?: { te: string; en: string };
  reviewer?: Types.ObjectId | null;
  reviewerName?: { te: string; en: string };
  legalSources: Types.ObjectId[];
  sourceCitations: string[];
  relatedJudgments: Types.ObjectId[];
  relatedVideos: Types.ObjectId[];
  applicableLaws: string[];
  status: WorkflowStatus;
  lastVerifiedDate?: Date | null;
  publishedAt?: Date | null;
  createdBy: Types.ObjectId;
  approvedBy?: Types.ObjectId | null;
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const LegalArticleSchema = new Schema<ILegalArticle>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    topicSlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    title: { type: LocalizedTextSchema, required: true },
    summary: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    content: { type: LocalizedTextSchema, required: true },
    featuredImage: {
      url: { type: String, default: "" },
      altTe: { type: String, default: "" },
      altEn: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    youtubeUrl: { type: String, default: "" },
    youtubeVideoId: { type: String, default: "" },
    author: { type: Schema.Types.ObjectId, ref: "Author", default: null },
    authorName: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    reviewer: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reviewerName: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    legalSources: [{ type: Schema.Types.ObjectId, ref: "LegalSource" }],
    sourceCitations: [{ type: String }],
    relatedJudgments: [{ type: Schema.Types.ObjectId, ref: "CourtJudgment" }],
    relatedVideos: [{ type: Schema.Types.ObjectId, ref: "Video" }],
    applicableLaws: [{ type: String }],
    status: {
      type: String,
      enum: ["draft", "review", "approved", "published", "scheduled", "archived"],
      default: "draft",
      index: true,
    },
    lastVerifiedDate: { type: Date, default: null },
    publishedAt: { type: Date, default: null, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

LegalArticleSchema.index({
  "title.te": "text",
  "title.en": "text",
  "summary.te": "text",
  "summary.en": "text",
  "content.te": "text",
  "content.en": "text",
});

export const LegalArticle: Model<ILegalArticle> =
  mongoose.models.LegalArticle ||
  mongoose.model<ILegalArticle>("LegalArticle", LegalArticleSchema);
