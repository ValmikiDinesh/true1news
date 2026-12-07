import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IYouTubeChannel extends Document {
  channelId: string;
  title: string;
  handle?: string;
  uploadsPlaylistId?: string;
  isActive: boolean;
  lastSyncedAt?: Date | null;
  lastSyncStatus?: "success" | "failed" | "never";
  lastSyncMessage?: string;
  addedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const YouTubeChannelSchema = new Schema<IYouTubeChannel>(
  {
    channelId: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    handle: { type: String, trim: true, default: "" },
    uploadsPlaylistId: { type: String, trim: true, default: "" },
    isActive: { type: Boolean, default: true },
    lastSyncedAt: { type: Date, default: null },
    lastSyncStatus: {
      type: String,
      enum: ["success", "failed", "never"],
      default: "never",
    },
    lastSyncMessage: { type: String, default: "" },
    addedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export const YouTubeChannel: Model<IYouTubeChannel> =
  mongoose.models.YouTubeChannel ||
  mongoose.model<IYouTubeChannel>("YouTubeChannel", YouTubeChannelSchema);
