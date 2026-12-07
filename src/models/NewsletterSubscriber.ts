import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface INewsletterSubscriber extends Document {
  email: string;
  preferredLanguage: "te" | "en";
  isActive: boolean;
  subscribedAt: Date;
  unsubscribedAt?: Date | null;
}

const NewsletterSubscriberSchema = new Schema<INewsletterSubscriber>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    preferredLanguage: {
      type: String,
      enum: ["te", "en"],
      default: "te",
    },
    isActive: { type: Boolean, default: true },
    subscribedAt: { type: Date, default: () => new Date() },
    unsubscribedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const NewsletterSubscriber: Model<INewsletterSubscriber> =
  mongoose.models.NewsletterSubscriber ||
  mongoose.model<INewsletterSubscriber>(
    "NewsletterSubscriber",
    NewsletterSubscriberSchema
  );
