import { cookies } from "next/headers";
import type { Locale } from "@/types";

export const LOCALE_COOKIE_NAME = "true1news_lang";

export async function getServerLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
    if (raw === "en" || raw === "te") {
      return raw;
    }
  } catch {
    // Fallback outside request context
  }
  return "te";
}
