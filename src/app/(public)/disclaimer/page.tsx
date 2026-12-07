import { getServerLocale } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { StaticPolicyPage } from "@/components/layout/StaticPolicyPage";
import {
  LEGAL_AWARENESS_DISCLAIMER_EN,
  LEGAL_AWARENESS_DISCLAIMER_TE,
} from "@/types";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title: locale === "te" ? "డిస్క్లైమర్" : "Disclaimer",
    description: "Legal and editorial disclaimer for TRUE1NEWS.",
    path: "/disclaimer",
    locale,
  });
}

export default async function DisclaimerPage() {
  const locale = await getServerLocale();
  return (
    <StaticPolicyPage
      locale={locale}
      titleTe="డిస్క్లైమర్ (చట్టపరమైన ప్రకటన)"
      titleEn="Legal & Editorial Disclaimer"
      sections={[
        {
          headingTe: "న్యాయ అవగాహన ప్రకటన",
          headingEn: "No Attorney-Client Relationship",
          bodyTe: LEGAL_AWARENESS_DISCLAIMER_TE,
          bodyEn: `${LEGAL_AWARENESS_DISCLAIMER_TE} ${LEGAL_AWARENESS_DISCLAIMER_EN} Reading content on TRUE1NEWS does not establish an advocate-client relationship.`,
        },
        {
          headingTe: "అధికారిక ఆధారాలు",
          headingEn: "Official Verification",
          bodyTe:
            "చట్టపరమైన నిర్ణయాలు తీసుకునే ముందు సంబంధిత అధికారిక గెజిట్‌లు, కోర్టు తీర్పులు మరియు అర్హత కలిగిన న్యాయవాది సలహాను తప్పనిసరిగా సంప్రదించండి.",
          bodyEn:
            "Always consult official government gazettes, certified court records, and a qualified advocate regarding specific legal matters.",
        },
      ]}
    />
  );
}
