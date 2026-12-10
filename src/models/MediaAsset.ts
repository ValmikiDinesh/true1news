import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IMediaAsset extends Document {
  url: string;
  publicId?: string;
  provider: "cloudinary" | "external_url" | "local";
  mimeType: string;
  bytes?: number;
  width?: number;
  height?: number;
  altTe?: string;
  altEn?: string;
  uploadedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: "" },
    provider: {
      type: String,
      enum: ["cloudinary", "external_url", "local"],
      default: "external_url",
    },
    mimeType: { type: String, default: "image/jpeg" },
    bytes: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    altTe: { type: String, default: "" },
    altEn: { type: String, default: "" },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const MediaAsset: Model<IMediaAsset> =
  mongoose.models.MediaAsset ||
  mongoose.model<IMediaAsset>("MediaAsset", MediaAssetSchema);
