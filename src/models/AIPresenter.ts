import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IAIPresenter extends Document {
  name: string;
  slug: string;
  personaType: "telugu_male" | "telugu_female" | "english";
  language: "te" | "en";
  provider: "heygen" | "synthesia" | "did";
  externalAvatarId: string;
  externalVoiceId: string;
  voiceLabel: string;
  authorizationConfirmed: boolean;
  disclosureLabel: { te: string; en: string };
  isActive: boolean;
  createdBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const AIPresenterSchema = new Schema<IAIPresenter>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    personaType: {
      type: String,
      enum: ["telugu_male", "telugu_female", "english"],
      required: true,
    },
    language: { type: String, enum: ["te", "en"], required: true },
    provider: {
      type: String,
      enum: ["heygen", "synthesia", "did"],
      required: true,
    },
    externalAvatarId: { type: String, default: "" },
    externalVoiceId: { type: String, default: "" },
    voiceLabel: { type: String, default: "" },
    authorizationConfirmed: { type: Boolean, default: false },
    disclosureLabel: {
      te: {
        type: String,
        default: "ఈ వీడియో AI న్యూస్ ప్రెజెంటర్ సహాయంతో రూపొందించబడింది.",
      },
      en: {
        type: String,
        default: "This video features an authorized AI news presenter.",
      },
    },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export const AIPresenter: Model<IAIPresenter> =
  mongoose.models.AIPresenter ||
  mongoose.model<IAIPresenter>("AIPresenter", AIPresenterSchema);
