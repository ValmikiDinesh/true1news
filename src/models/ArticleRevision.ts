import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { WorkflowStatus } from "@/types";
import { LocalizedTextSchema } from "./shared";

export interface IArticleRevision extends Document {
  articleId: Types.ObjectId;
  version: number;
  title: { te: string; en: string };
  summary: { te: string; en: string };
  content: { te: string; en: string };
  status: WorkflowStatus;
  editedBy: Types.ObjectId;
  changeNote: string;
  createdAt: Date;
}

const ArticleRevisionSchema = new Schema<IArticleRevision>(
  {
    articleId: {
      type: Schema.Types.ObjectId,
      ref: "NewsArticle",
      required: true,
      index: true,
    },
    version: { type: Number, required: true },
    title: { type: LocalizedTextSchema, required: true },
    summary: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    content: { type: LocalizedTextSchema, required: true },
    status: {
      type: String,
      enum: ["draft", "review", "approved", "published", "scheduled", "archived"],
      required: true,
    },
    editedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    changeNote: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ArticleRevisionSchema.index({ articleId: 1, version: -1 }, { unique: true });

export const ArticleRevision: Model<IArticleRevision> =
  mongoose.models.ArticleRevision ||
  mongoose.model<IArticleRevision>("ArticleRevision", ArticleRevisionSchema);
