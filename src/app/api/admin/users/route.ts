import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { ROLE_DEFINITIONS } from "@/lib/auth/permissions";
import { hashPassword } from "@/lib/auth/password";
import { safeConnectDB } from "@/lib/db/mongoose";
import { User } from "@/models/User";
import { Role } from "@/models/Role";
import { createUserSchema } from "@/lib/security/validation";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET() {
  const auth = await requireApiAuth("users:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const users = await User.find({ isDeleted: false })
    .sort({ createdAt: -1 })
    .select("name email roleSlug title barCouncilId isActive lastLoginAt createdAt")
    .lean();

  return NextResponse.json({
    users,
    roles: Object.entries(ROLE_DEFINITIONS).map(([slug, def]) => ({
      slug,
      name: def.name,
      description: def.description,
      permissions: def.permissions,
    })),
  });
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("users:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    if (
      parsed.data.roleSlug === "super_admin" &&
      auth.user.roleSlug !== "super_admin"
    ) {
      return NextResponse.json(
        { error: "Only a Super Admin can create another Super Admin" },
        { status: 403 }
      );
    }

    const exists = await User.findOne({ email: parsed.data.email }).lean();
    if (exists) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 }
      );
    }

    const roleDoc = await Role.findOne({ slug: parsed.data.roleSlug });
    const passwordHash = await hashPassword(parsed.data.password);

    const created = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      roleSlug: parsed.data.roleSlug,
      roleId: roleDoc?._id,
      title: parsed.data.title || "",
      barCouncilId: parsed.data.barCouncilId || "",
      isActive: true,
    });

    await recordAuditLog({
      actor: auth.user,
      action: "users.create",
      resourceType: "user",
      resourceId: created._id.toString(),
      details: { email: created.email, roleSlug: created.roleSlug },
      request,
    });

    return NextResponse.json(
      {
        user: {
          _id: created._id,
          name: created.name,
          email: created.email,
          roleSlug: created.roleSlug,
          title: created.title,
          isActive: created.isActive,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Admin Users POST Error]:", err);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}
