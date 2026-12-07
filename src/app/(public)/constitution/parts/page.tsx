import Link from "next/link";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getConstitutionOverview } from "@/lib/db/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  const t = getText(locale);
  return buildPageMetadata({
    title: t.parts,
    description: "Parts of the Constitution of India (Part I to Part XXII).",
    path: "/constitution/parts",
    locale,
  });
}

export default async function ConstitutionPartsPage() {
  const locale = await getServerLocale();
  const t = getText(locale);
  const data = await getConstitutionOverview();
  const parts = data.parts as Array<{
    _id: string;
    partNumber: string;
    title: { te: string; en: string };
    articleRange: string;
    isOmitted: boolean;
  }>;

  return (
    <div className="mx-auto max-w-6xl px-3 py-8 sm:px-6">
      <nav className="mb-4 text-xs text-slate-500">
        <Link href="/" className="hover:underline">
          {t.home}
        </Link>{" "}
        /{" "}
        <Link href="/constitution" className="hover:underline">
          {t.constitution}
        </Link>{" "}
        / <span className="font-semibold text-slate-900">{t.parts}</span>
      </nav>

      <h1 className="mb-6 text-2xl font-extrabold text-[#0f2544] sm:text-3xl">
        {t.parts}
      </h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {parts.map((part) => (
          <div
            key={part._id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase text-amber-800">
                Part {part.partNumber}
              </span>
              <div className="flex items-center gap-2">
                <Badge variant="slate">{part.articleRange}</Badge>
                {part.isOmitted ? (
                  <Badge variant="destructive">Repealed</Badge>
                ) : null}
              </div>
            </div>
            <h2 className="mt-2 text-base font-bold text-slate-900 te-prose">
              {pickLocalized(part.title, locale)}
            </h2>
          </div>
        ))}
      </div>
    </div>
  );
}
