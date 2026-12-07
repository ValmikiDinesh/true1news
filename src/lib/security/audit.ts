import { AuditLog } from "@/models/AuditLog";
import type { AuthenticatedUser } from "@/lib/auth/session";

export async function recordAuditLog(params: {
  actor?: AuthenticatedUser | null;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  request?: Request;
}): Promise<void> {
  try {
    const ipAddress =
      params.request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      params.request?.headers.get("x-real-ip") ||
      "";
    const userAgent = params.request?.headers.get("user-agent") || "";

    await AuditLog.create({
      actorId: params.actor?.id || null,
      actorEmail: params.actor?.email || params.actorEmail || "",
      actorRole: params.actor?.roleSlug || params.actorRole || "",
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId || "",
      details: params.details || {},
      ipAddress,
      userAgent,
    });
  } catch (err) {
    console.error("[TRUE1NEWS AuditLog error]:", err);
  }
}
