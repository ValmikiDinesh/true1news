import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { Permission, RoleSlug } from "@/types";

export interface IRole extends Document {
  slug: RoleSlug;
  name: string;
  description: string;
  permissions: Permission[];
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RoleSchema = new Schema<IRole>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      enum: [
        "super_admin",
        "administrator",
        "editor",
        "journalist",
        "legal_reviewer",
        "video_manager",
      ],
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    permissions: [{ type: String, required: true }],
    isSystem: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Role: Model<IRole> =
  mongoose.models.Role || mongoose.model<IRole>("Role", RoleSchema);
