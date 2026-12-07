import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { WorkflowStatus } from "@/types";
import { LocalizedTextSchema } from "./shared";

export interface INewsArticle extends Document {
  slug: string;
  title: { te: string; en: string };
  summary: { te: string; en: string };
  content: { te: string; en: string };
  category: Types.ObjectId;
  categorySlug: string;
  tags: Types.ObjectId[];
  author?: Types.ObjectId | null;
  authorName?: { te: string; en: string };
  featuredImage?: {
    url: string;
    altTe?: string;
    altEn?: string;
    captionTe?: string;
    captionEn?: string;
    publicId?: string;
  };
  youtubeUrl?: string;
  youtubeVideoId?: string;
  status: WorkflowStatus;
  isBreaking: boolean;
  isFeatured: boolean;
  views: number;
  publishedAt?: Date | null;
  scheduledAt?: Date | null;
  reviewedBy?: Types.ObjectId | null;
  approvedBy?: Types.ObjectId | null;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId | null;
  seo?: {
    metaTitleTe?: string;
    metaTitleEn?: string;
    metaDescriptionTe?: string;
    metaDescriptionEn?: string;
    canonicalUrl?: string;
  };
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const NewsArticleSchema = new Schema<INewsArticle>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: LocalizedTextSchema, required: true },
    summary: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    content: { type: LocalizedTextSchema, required: true },
    category: { type: Schema.Types.ObjectId, ref: "NewsCategory", required: true, index: true },
    categorySlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    tags: [{ type: Schema.Types.ObjectId, ref: "Tag" }],
    author: { type: Schema.Types.ObjectId, ref: "Author", default: null },
    authorName: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    featuredImage: {
      url: { type: String, default: "" },
      altTe: { type: String, default: "" },
      altEn: { type: String, default: "" },
      captionTe: { type: String, default: "" },
      captionEn: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    youtubeUrl: { type: String, default: "" },
    youtubeVideoId: { type: String, default: "" },
    status: {
      type: String,
      enum: ["draft", "review", "approved", "published", "scheduled", "archived"],
      default: "draft",
      index: true,
    },
    isBreaking: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    views: { type: Number, default: 0, index: true },
    publishedAt: { type: Date, default: null, index: true },
    scheduledAt: { type: Date, default: null, index: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    seo: {
      metaTitleTe: { type: String, default: "" },
      metaTitleEn: { type: String, default: "" },
      metaDescriptionTe: { type: String, default: "" },
      metaDescriptionEn: { type: String, default: "" },
      canonicalUrl: { type: String, default: "" },
    },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

NewsArticleSchema.index({ status: 1, publishedAt: -1 });
NewsArticleSchema.index({ categorySlug: 1, status: 1, publishedAt: -1 });
NewsArticleSchema.index({
  "title.te": "text",
  "title.en": "text",
  "summary.te": "text",
  "summary.en": "text",
  "content.te": "text",
  "content.en": "text",
});

export const NewsArticle: Model<INewsArticle> =
  mongoose.models.NewsArticle ||
  mongoose.model<INewsArticle>("NewsArticle", NewsArticleSchema);
