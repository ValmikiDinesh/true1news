import { Schema } from "mongoose";

export const LocalizedTextSchema = new Schema(
  {
    te: { type: String, trim: true, default: "" },
    en: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

export const RequiredLocalizedTextSchema = new Schema(
  {
    te: { type: String, trim: true, required: true },
    en: { type: String, trim: true, required: true },
  },
  { _id: false }
);
