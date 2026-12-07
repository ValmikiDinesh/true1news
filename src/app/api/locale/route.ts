import { NextResponse } from "next/server";
import { z } from "zod";
import { LOCALE_COOKIE_NAME } from "@/lib/i18n/locale";

const localeBodySchema = z.object({
  locale: z.enum(["te", "en"]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = localeBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid locale" }, { status: 400 });
    }

    const res = NextResponse.json({ ok: true, locale: parsed.data.locale });
    res.cookies.set(LOCALE_COOKIE_NAME, parsed.data.locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      httpOnly: false,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
