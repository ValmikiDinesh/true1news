import Link from "next/link";
import { BookOpen, Gavel, ScrollText, Shield } from "lucide-react";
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
    title: t.constitution,
    description: t.constitutionSubtitle,
    path: "/constitution",
    locale,
  });
}

export default async function ConstitutionHubPage() {
  const locale = await getServerLocale();
  const t = getText(locale);
  const data = await getConstitutionOverview();

  const parts = data.parts as Array<{
    _id: string;
    partNumber: string;
    slug: string;
    title: { te: string; en: string };
    articleRange: string;
    isOmitted: boolean;
  }>;
  const articles = data.articles as Array<{
    _id: string;
    articleNumber: string;
    slug: string;
    partNumber: string;
    title: { te: string; en: string };
    provisionStatus: string;
    simpleExplanation?: { te: string; en: string };
  }>;

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#0f2544] to-[#1e3a5f] p-6 text-white sm:p-8">
        <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
          <BookOpen className="h-4 w-4" />
          {t.rightsNote}
        </div>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-4xl te-prose">
          {t.constitution}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-200 sm:text-base te-prose">
          {t.constitutionSubtitle}
        </p>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link
            href="/constitution/preamble"
            className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            {t.preamble}
          </Link>
          <Link
            href="/constitution/parts"
            className="rounded-lg bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
          >
            {t.parts} ({parts.length})
          </Link>
          <Link
            href="/constitution/schedules"
            className="rounded-lg bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
          >
            {t.schedules} ({data.schedules.length})
          </Link>
          <Link
            href="/constitution/amendments"
            className="rounded-lg bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
          >
            {t.amendments} ({data.amendments.length})
          </Link>
          <Link
            href="/constitution/judgments"
            className="rounded-lg bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
          >
            {t.judgments} ({data.judgments.length})
          </Link>
        </div>
      </div>

      {/* Pillars: Fundamental Rights, DPSP, Fundamental Duties */}
      <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-amber-200 bg-white p-5">
          <Shield className="h-6 w-6 text-amber-700" />
          <h2 className="mt-2 text-base font-extrabold text-[#0f2544]">
            {t.fundamentalRights}
          </h2>
          <p className="mt-1 text-xs text-slate-600 te-prose">
            {locale === "te"
              ? "భాగం III (ఆర్టికల్స్ 12 – 35): సమానత్వం, స్వేచ్ఛ, జీవించే హక్కు మరియు రాజ్యాంగ పరిహార హక్కులు."
              : "Part III (Articles 12 – 35): Enforceable rights guaranteeing equality, liberty, life, and constitutional remedies."}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <ScrollText className="h-6 w-6 text-[#0f2544]" />
          <h2 className="mt-2 text-base font-extrabold text-[#0f2544]">{t.dpsp}</h2>
          <p className="mt-1 text-xs text-slate-600 te-prose">
            {locale === "te"
              ? "భాగం IV (ఆర్టికల్స్ 36 – 51): ప్రజా సంక్షేమం మరియు న్యాయమైన పాలన కోసం రాజ్యానికి మార్గదర్శక సూత్రాలు."
              : "Part IV (Articles 36 – 51): Guiding constitutional principles for social and economic justice."}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <Gavel className="h-6 w-6 text-[#b91c1c]" />
          <h2 className="mt-2 text-base font-extrabold text-[#0f2544]">
            {t.fundamentalDuties}
          </h2>
          <p className="mt-1 text-xs text-slate-600 te-prose">
            {locale === "te"
              ? "భాగం IVA (ఆర్టికల్ 51A): 42వ మరియు 86వ సవరణల ద్వారా చేర్చబడిన పౌరుల ప్రాథమిక విధులు."
              : "Part IVA (Article 51A): Civic duties of Indian citizens inserted by the 42nd and 86th Amendments."}
          </p>
        </div>
      </section>

      {/* Published Articles Directory */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-2">
          <h2 className="text-xl font-extrabold text-[#0f2544]">{t.articles}</h2>
        </div>

        {articles.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((art) => (
              <Link
                key={art._id}
                href={`/constitution/articles/${art.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-amber-500 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-black text-amber-800">
                    Article {art.articleNumber}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="slate">Part {art.partNumber}</Badge>
                    <Badge
                      variant={
                        art.provisionStatus === "operative"
                          ? "emerald"
                          : art.provisionStatus === "omitted" ||
                              art.provisionStatus === "repealed"
                            ? "destructive"
                            : "gold"
                      }
                    >
                      {art.provisionStatus}
                    </Badge>
                  </div>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 te-prose">
                  {pickLocalized(art.title, locale)}
                </h3>
                {pickLocalized(art.simpleExplanation, locale) ? (
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2 te-prose">
                    {pickLocalized(art.simpleExplanation, locale)}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            {t.noConstitutionYet}
          </div>
        )}
      </section>
    </div>
  );
}
