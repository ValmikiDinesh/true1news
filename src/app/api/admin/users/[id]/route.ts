import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { User } from "@/models/User";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";

const updateUserSchema = z.object({
  roleSlug: z
    .enum([
      "super_admin",
      "administrator",
      "editor",
      "journalist",
      "legal_reviewer",
      "video_manager",
    ])
    .optional(),
  isActive: z.boolean().optional(),
  title: z.string().max(120).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("users:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const target = await User.findOne({ _id: id, isDeleted: false });
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (
    (target.roleSlug === "super_admin" || parsed.data.roleSlug === "super_admin") &&
    auth.user.roleSlug !== "super_admin"
  ) {
    return NextResponse.json(
      { error: "Only Super Admin can modify Super Admin accounts" },
      { status: 403 }
    );
  }

  if (parsed.data.roleSlug) target.roleSlug = parsed.data.roleSlug;
  if (parsed.data.isActive !== undefined) target.isActive = parsed.data.isActive;
  if (parsed.data.title !== undefined) target.title = parsed.data.title;

  await target.save();

  await recordAuditLog({
    actor: auth.user,
    action: "users.update",
    resourceType: "user",
    resourceId: id,
    details: parsed.data,
    request,
  });

  return NextResponse.json({
    user: {
      _id: target._id,
      name: target.name,
      email: target.email,
      roleSlug: target.roleSlug,
      isActive: target.isActive,
      title: target.title,
    },
  });
}
