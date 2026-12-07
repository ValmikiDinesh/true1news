import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { RoleSlug } from "@/types";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  roleSlug: RoleSlug;
  roleId?: Types.ObjectId;
  title?: string;
  barCouncilId?: string;
  bio?: { te: string; en: string };
  avatarUrl?: string;
  isActive: boolean;
  isDeleted: boolean;
  deletedAt?: Date | null;
  lastLoginAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    roleSlug: {
      type: String,
      required: true,
      enum: [
        "super_admin",
        "administrator",
        "editor",
        "journalist",
        "legal_reviewer",
        "video_manager",
      ],
      index: true,
    },
    roleId: { type: Schema.Types.ObjectId, ref: "Role" },
    title: { type: String, trim: true, default: "" },
    barCouncilId: { type: String, trim: true, default: "" },
    bio: {
      te: { type: String, default: "" },
      en: { type: String, default: "" },
    },
    avatarUrl: { type: String, default: "" },
    isActive: { type: Boolean, default: true, index: true },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
