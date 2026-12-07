import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import { LocalizedTextSchema } from "./shared";

export interface IVideo extends Document {
  slug: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  title: { te: string; en: string };
  description: { te: string; en: string };
  category?: Types.ObjectId | null;
  categorySlug: string;
  playlistName?: string;
  thumbnailUrl: string;
  duration?: string;
  isFeatured: boolean;
  isPublished: boolean;
  isShort: boolean;
  sourceType: "manual" | "youtube_sync";
  channelId?: string;
  publishedAt: Date;
  addedBy?: Types.ObjectId | null;
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const VideoSchema = new Schema<IVideo>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    youtubeUrl: { type: String, required: true, trim: true },
    youtubeVideoId: { type: String, required: true, trim: true, index: true },
    title: { type: LocalizedTextSchema, required: true },
    description: { type: LocalizedTextSchema, default: () => ({ te: "", en: "" }) },
    category: { type: Schema.Types.ObjectId, ref: "VideoCategory", default: null },
    categorySlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    playlistName: { type: String, trim: true, default: "" },
    thumbnailUrl: { type: String, default: "" },
    duration: { type: String, default: "" },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    isShort: { type: Boolean, default: false },
    sourceType: {
      type: String,
      enum: ["manual", "youtube_sync"],
      default: "manual",
    },
    channelId: { type: String, default: "" },
    publishedAt: { type: Date, default: () => new Date(), index: true },
    addedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

VideoSchema.index({ isPublished: 1, isDeleted: 1, publishedAt: -1 });
VideoSchema.index({
  "title.te": "text",
  "title.en": "text",
  "description.te": "text",
  "description.en": "text",
});

export const Video: Model<IVideo> =
  mongoose.models.Video || mongoose.model<IVideo>("Video", VideoSchema);
