import Link from "next/link";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText } from "@/lib/i18n/dictionaries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata() {
  const locale = await getServerLocale();
  const t = getText(locale);
  return buildPageMetadata({
    title: t.preamble,
    description: "Preamble to the Constitution of India in English and Telugu.",
    path: "/constitution/preamble",
    locale,
  });
}

export default async function PreamblePage() {
  const locale = await getServerLocale();
  const t = getText(locale);

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-6">
      <nav className="mb-4 text-xs text-slate-500">
        <Link href="/" className="hover:underline">
          {t.home}
        </Link>{" "}
        /{" "}
        <Link href="/constitution" className="hover:underline">
          {t.constitution}
        </Link>{" "}
        / <span className="font-semibold text-slate-900">{t.preamble}</span>
      </nav>

      <div className="rounded-2xl border border-amber-300 bg-white p-6 shadow-xs sm:p-10">
        <h1 className="text-2xl font-extrabold text-[#0f2544] sm:text-3xl te-prose">
          {t.preamble}
        </h1>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-5">
            <h2 className="text-sm font-black uppercase tracking-wider text-amber-900">
              {t.officialEnglishText}
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-800">
              {`WE, THE PEOPLE OF INDIA, having solemnly resolved to constitute India into a SOVEREIGN SOCIALIST SECULAR DEMOCRATIC REPUBLIC and to secure to all its citizens:

JUSTICE, social, economic and political;
LIBERTY of thought, expression, belief, faith and worship;
EQUALITY of status and of opportunity;
and to promote among them all
FRATERNITY assuring the dignity of the individual and the unity and integrity of the Nation;

IN OUR CONSTITUENT ASSEMBLY this twenty-sixth day of November, 1949, do HEREBY ADOPT, ENACT AND GIVE TO OURSELVES THIS CONSTITUTION.`}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-sm font-black uppercase tracking-wider text-[#0f2544]">
              {t.teluguTranslation}
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-800 te-prose">
              {`భారత ప్రజలమైన మేము, భారతదేశాన్ని ఒక సర్వసత్తాక, సామ్యవాద, లౌకిక, ప్రజాస్వామ్య, గణతంత్ర రాజ్యంగా రూపొందించడానికి మరియు దాని పౌరులందరికీ:

సామాజిక, ఆర్థిక, రాజకీయ న్యాయాన్ని;
ఆలోచన, భావప్రకటన, విశ్వాసం, ధర్మం మరియు ఆరాధనలలో స్వాతంత్ర్యాన్ని;
హోదా మరియు అవకాశాలలో సమానత్వాన్ని చేకూర్చడానికి;
మరియు వ్యక్తి గౌరవాన్ని, జాతీయ సమైక్యతను, సమగ్రతను కాపాడే సౌభ్రాతృత్వాన్ని పెంపొందించడానికి దృఢనిశ్చయంతో;

1949 నవంబర్ 26వ తేదీన మా రాజ్యాంగ పరిషత్తులో ఈ రాజ్యాంగాన్ని ఆమోదించి, శాసనంగా రూపొందించి, మాకు మేమే సమర్పించుకుంటున్నాము.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
