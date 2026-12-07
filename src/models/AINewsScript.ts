import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IAINewsScript extends Document {
  title: string;
  language: "te" | "en";
  scriptText: string;
  pronunciationNotes: string;
  presenterId: Types.ObjectId;
  relatedArticleId?: Types.ObjectId | null;
  status: "draft" | "ready_for_generation" | "approved" | "rejected";
  createdBy: Types.ObjectId;
  approvedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const AINewsScriptSchema = new Schema<IAINewsScript>(
  {
    title: { type: String, required: true, trim: true },
    language: { type: String, enum: ["te", "en"], required: true },
    scriptText: { type: String, required: true },
    pronunciationNotes: { type: String, default: "" },
    presenterId: { type: Schema.Types.ObjectId, ref: "AIPresenter", required: true },
    relatedArticleId: { type: Schema.Types.ObjectId, ref: "NewsArticle", default: null },
    status: {
      type: String,
      enum: ["draft", "ready_for_generation", "approved", "rejected"],
      default: "draft",
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export const AINewsScript: Model<IAINewsScript> =
  mongoose.models.AINewsScript ||
  mongoose.model<IAINewsScript>("AINewsScript", AINewsScriptSchema);
