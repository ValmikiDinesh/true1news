import Link from "next/link";
import { Radio } from "lucide-react";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types";

export interface TickerItem {
  slug: string;
  title: { te: string; en: string };
}

export function BreakingTicker({
  items,
  locale,
}: {
  items: TickerItem[];
  locale: Locale;
}) {
  const t = getText(locale);
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="border-b border-red-900/20 bg-[#b91c1c] text-white">
      <div className="mx-auto flex max-w-7xl items-center overflow-hidden px-3 py-2 sm:px-6">
        <span className="mr-3 inline-flex shrink-0 items-center gap-1.5 rounded bg-white px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-[#b91c1c]">
          <Radio className="h-3.5 w-3.5" />
          {t.breaking}
        </span>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="animate-ticker gap-8 text-sm font-semibold">
            {[...items, ...items].map((item, idx) => (
              <Link
                key={`${item.slug}-${idx}`}
                href={`/article/${item.slug}`}
                className="whitespace-nowrap hover:underline"
              >
                {pickLocalized(item.title, locale)}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
