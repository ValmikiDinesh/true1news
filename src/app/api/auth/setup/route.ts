import { NextResponse } from "next/server";
import { safeConnectDB } from "@/lib/db/mongoose";
import { ensureSystemTaxonomy } from "@/lib/db/bootstrap";
import { User } from "@/models/User";
import { Role } from "@/models/Role";
import { hashPassword } from "@/lib/auth/password";
import { attachSessionCookie, createSessionToken } from "@/lib/auth/session";
import { setupSuperAdminSchema } from "@/lib/security/validation";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET() {
  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json(
      { needsSetup: false, dbConnected: false, error: db.error },
      { status: 200 }
    );
  }
  const userCount = await User.countDocuments({ isDeleted: false });
  return NextResponse.json({ needsSetup: userCount === 0, dbConnected: true });
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json(
      { error: "Database connection unavailable" },
      { status: 503 }
    );
  }

  const existingCount = await User.countDocuments({ isDeleted: false });
  if (existingCount > 0) {
    return NextResponse.json(
      { error: "Initial setup already completed. Please sign in." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = setupSuperAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid setup input" },
        { status: 400 }
      );
    }

    await ensureSystemTaxonomy();
    const superAdminRole = await Role.findOne({ slug: "super_admin" });
    const passwordHash = await hashPassword(parsed.data.password);

    const created = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      roleSlug: "super_admin",
      roleId: superAdminRole?._id,
      title: parsed.data.title || "Founder & Managing Advocate",
      barCouncilId: parsed.data.barCouncilId || "",
      isActive: true,
    });

    const token = await createSessionToken({
      userId: created._id.toString(),
      email: created.email,
      name: created.name,
      roleSlug: created.roleSlug,
    });

    const res = NextResponse.json(
      {
        user: {
          id: created._id.toString(),
          name: created.name,
          email: created.email,
          roleSlug: created.roleSlug,
        },
      },
      { status: 201 }
    );
    attachSessionCookie(res, token);

    await recordAuditLog({
      actorEmail: created.email,
      actorRole: created.roleSlug,
      action: "system.initial_super_admin_created",
      resourceType: "user",
      resourceId: created._id.toString(),
      request,
    });

    return res;
  } catch (err) {
    console.error("[Setup Error]:", err);
    return NextResponse.json(
      { error: "Failed to complete initial setup" },
      { status: 500 }
    );
  }
}
