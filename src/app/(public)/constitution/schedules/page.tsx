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
    title: t.schedules,
    description: "Twelve Schedules of the Constitution of India.",
    path: "/constitution/schedules",
    locale,
  });
}

export default async function ConstitutionSchedulesPage() {
  const locale = await getServerLocale();
  const t = getText(locale);
  const data = await getConstitutionOverview();
  const schedules = data.schedules as Array<{
    _id: string;
    scheduleNumber: number;
    title: { te: string; en: string };
    relatedArticles: string[];
    addedByAmendment?: string;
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
        / <span className="font-semibold text-slate-900">{t.schedules}</span>
      </nav>

      <h1 className="mb-6 text-2xl font-extrabold text-[#0f2544] sm:text-3xl">
        {t.schedules}
      </h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {schedules.map((sch) => (
          <div
            key={sch._id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-amber-800">
                Schedule {sch.scheduleNumber}
              </span>
              {sch.addedByAmendment ? (
                <Badge variant="gold">{sch.addedByAmendment}</Badge>
              ) : null}
            </div>
            <h2 className="mt-2 text-base font-bold text-slate-900 te-prose">
              {pickLocalized(sch.title, locale)}
            </h2>
            {sch.relatedArticles?.length > 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                Related Articles: {sch.relatedArticles.join(", ")}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
