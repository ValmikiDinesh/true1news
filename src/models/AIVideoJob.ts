import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IAIVideoJob extends Document {
  scriptId: Types.ObjectId;
  presenterId: Types.ObjectId;
  provider: "heygen" | "synthesia" | "did";
  externalJobId?: string;
  generationStatus:
    | "provider_not_configured"
    | "queued"
    | "processing"
    | "completed"
    | "failed";
  providerMessage: string;
  outputVideoUrl?: string;
  humanReviewStatus: "pending" | "approved" | "rejected";
  reviewedBy?: Types.ObjectId | null;
  reviewNote?: string;
  publishedYouTubeUrl?: string;
  publishedVideoId?: Types.ObjectId | null;
  aiDisclosed: boolean;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AIVideoJobSchema = new Schema<IAIVideoJob>(
  {
    scriptId: { type: Schema.Types.ObjectId, ref: "AINewsScript", required: true },
    presenterId: { type: Schema.Types.ObjectId, ref: "AIPresenter", required: true },
    provider: {
      type: String,
      enum: ["heygen", "synthesia", "did"],
      required: true,
    },
    externalJobId: { type: String, default: "" },
    generationStatus: {
      type: String,
      enum: [
        "provider_not_configured",
        "queued",
        "processing",
        "completed",
        "failed",
      ],
      default: "provider_not_configured",
    },
    providerMessage: { type: String, default: "" },
    outputVideoUrl: { type: String, default: "" },
    humanReviewStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reviewNote: { type: String, default: "" },
    publishedYouTubeUrl: { type: String, default: "" },
    publishedVideoId: { type: Schema.Types.ObjectId, ref: "Video", default: null },
    aiDisclosed: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const AIVideoJob: Model<IAIVideoJob> =
  mongoose.models.AIVideoJob ||
  mongoose.model<IAIVideoJob>("AIVideoJob", AIVideoJobSchema);
