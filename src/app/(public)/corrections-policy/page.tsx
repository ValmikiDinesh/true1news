import { getServerLocale } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { StaticPolicyPage } from "@/components/layout/StaticPolicyPage";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title: locale === "te" ? "దిద్దుబాటు విధానం" : "Corrections Policy",
    description: "How TRUE1NEWS handles factual corrections and legal updates.",
    path: "/corrections-policy",
    locale,
  });
}

export default async function CorrectionsPolicyPage() {
  const locale = await getServerLocale();
  return (
    <StaticPolicyPage
      locale={locale}
      titleTe="దిద్దుబాటు విధానం"
      titleEn="Corrections Policy"
      sections={[
        {
          headingTe: "పారదర్శక దిద్దుబాట్లు",
          headingEn: "Transparent Corrections",
          bodyTe:
            "మా కథనాల్లో ఏదైనా వాస్తవ లోపం గుర్తించబడితే, వెంటనే సమీక్షించి సరిదిద్దబడుతుంది. ముఖ్యమైన మార్పులకు కథనం పైభాగంలో లేదా దిగువన స్పష్టమైన నవీకరణ తేదీ చూపబడుతుంది.",
          bodyEn:
            "If a factual inaccuracy is identified in any article, our editorial desk promptly reviews and corrects it, displaying the updated timestamp clearly on the article page.",
        },
        {
          headingTe: "రాజ్యాంగ సవరణల నవీకరణ",
          headingEn: "Statutory & Constitutional Updates",
          bodyTe:
            "రాజ్యాంగ సవరణలు లేదా సుప్రీంకోర్టు తీర్పుల కారణంగా నిబంధనలు మారినప్పుడు, పాత వెర్షన్ చరిత్రను భద్రపరుస్తూ కొత్త వెర్షన్ ప్రచురించబడుతుంది.",
          bodyEn:
            "When constitutional provisions are amended or interpreted by new judgments, previous versions are archived in version history while the verified revision is published.",
        },
      ]}
    />
  );
}
