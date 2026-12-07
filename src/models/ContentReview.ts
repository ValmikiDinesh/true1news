import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IContentReview extends Document {
  entityType: "news" | "constitution" | "legal" | "ai_video";
  entityId: Types.ObjectId;
  entityTitle: string;
  submittedBy: Types.ObjectId;
  assignedReviewer?: Types.ObjectId | null;
  status: "pending" | "approved" | "changes_requested" | "rejected";
  reviewNotes: string;
  reviewedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ContentReviewSchema = new Schema<IContentReview>(
  {
    entityType: {
      type: String,
      enum: ["news", "constitution", "legal", "ai_video"],
      required: true,
      index: true,
    },
    entityId: { type: Schema.Types.ObjectId, required: true, index: true },
    entityTitle: { type: String, required: true },
    submittedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    assignedReviewer: { type: Schema.Types.ObjectId, ref: "User", default: null },
    status: {
      type: String,
      enum: ["pending", "approved", "changes_requested", "rejected"],
      default: "pending",
      index: true,
    },
    reviewNotes: { type: String, default: "" },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const ContentReview: Model<IContentReview> =
  mongoose.models.ContentReview ||
  mongoose.model<IContentReview>("ContentReview", ContentReviewSchema);
