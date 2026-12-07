import { NextResponse } from "next/server";
import { safeConnectDB } from "@/lib/db/mongoose";
import { ensureSystemTaxonomy } from "@/lib/db/bootstrap";
import { User } from "@/models/User";
import { verifyPassword } from "@/lib/auth/password";
import { attachSessionCookie, createSessionToken } from "@/lib/auth/session";
import { loginSchema } from "@/lib/security/validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429 }
    );
  }

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json(
      { error: "Database connection unavailable. Check MONGODB_URI configuration." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Valid email and password (min 8 chars) are required" },
        { status: 400 }
      );
    }

    const user = await User.findOne({
      email: parsed.data.email,
      isDeleted: false,
    }).select("+passwordHash");

    if (!user || !user.isActive) {
      await recordAuditLog({
        actorEmail: parsed.data.email,
        action: "auth.login_failed",
        resourceType: "user",
        details: { reason: "user_not_found_or_inactive" },
        request,
      });
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      await recordAuditLog({
        actorEmail: user.email,
        actorRole: user.roleSlug,
        action: "auth.login_failed",
        resourceType: "user",
        resourceId: user._id.toString(),
        details: { reason: "invalid_password" },
        request,
      });
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    await ensureSystemTaxonomy();

    user.lastLoginAt = new Date();
    await user.save();

    const token = await createSessionToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      roleSlug: user.roleSlug,
    });

    const res = NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        roleSlug: user.roleSlug,
        title: user.title,
      },
    });
    attachSessionCookie(res, token);

    await recordAuditLog({
      actor: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        roleSlug: user.roleSlug,
      },
      action: "auth.login_success",
      resourceType: "user",
      resourceId: user._id.toString(),
      request,
    });

    return res;
  } catch (err) {
    console.error("[Login Error]:", err);
    return NextResponse.json(
      { error: "Unable to process login" },
      { status: 500 }
    );
  }
}
