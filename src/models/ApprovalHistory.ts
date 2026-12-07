import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IApprovalHistory extends Document {
  entityType: "news" | "constitution" | "legal" | "ai_video";
  entityId: Types.ObjectId;
  fromStatus: string;
  toStatus: string;
  actorId: Types.ObjectId;
  actorRole: string;
  note: string;
  createdAt: Date;
}

const ApprovalHistorySchema = new Schema<IApprovalHistory>(
  {
    entityType: {
      type: String,
      enum: ["news", "constitution", "legal", "ai_video"],
      required: true,
      index: true,
    },
    entityId: { type: Schema.Types.ObjectId, required: true, index: true },
    fromStatus: { type: String, required: true },
    toStatus: { type: String, required: true },
    actorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    actorRole: { type: String, required: true },
    note: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const ApprovalHistory: Model<IApprovalHistory> =
  mongoose.models.ApprovalHistory ||
  mongoose.model<IApprovalHistory>("ApprovalHistory", ApprovalHistorySchema);
