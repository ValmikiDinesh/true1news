import { NextResponse } from "next/server";

export function verifySameOrigin(request: Request): NextResponse | null {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    // Non-browser API clients (curl, server-to-server) may omit Origin; cookie-backed browser CSRF always sends Origin on cross-origin posts.
    return null;
  }

  const host = request.headers.get("host");
  if (!host) return null;

  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      return NextResponse.json(
        { error: "Cross-origin request blocked" },
        { status: 403 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Invalid origin header" }, { status: 403 });
  }

  return null;
}
