import { getServerLocale } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { StaticPolicyPage } from "@/components/layout/StaticPolicyPage";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title: locale === "te" ? "మా గురించి" : "About Us",
    description: "TRUE1NEWS — News. Truth. Justice. Telugu & English news and legal literacy platform.",
    path: "/about",
    locale,
  });
}

export default async function AboutPage() {
  const locale = await getServerLocale();
  return (
    <StaticPolicyPage
      locale={locale}
      titleTe="TRUE1NEWS గురించి"
      titleEn="About TRUE1NEWS"
      sections={[
        {
          headingTe: "మా లక్ష్యం — నిజం కోసం, న్యాయం కోసం",
          headingEn: "Our Mission — News. Truth. Justice.",
          bodyTe:
            "TRUE1NEWS అనేది తెలుగు మరియు ఆంగ్ల భాషల్లో విశ్వసనీయమైన వార్తలను, భారత రాజ్యాంగం మరియు పౌర హక్కులపై సరళమైన న్యాయ అవగాహనను అందించే స్వతంత్ర డిజిటల్ వేదిక.",
          bodyEn:
            "TRUE1NEWS is an independent digital news and legal education platform founded to deliver verified Telugu and English journalism alongside accessible explanations of the Constitution of India and citizens' rights.",
        },
        {
          headingTe: "రాజ్యాంగ విద్య & న్యాయ అవగాహన",
          headingEn: "Constitutional Literacy & Legal Awareness",
          bodyTe:
            "ప్రతి పౌరుడు తమ ప్రాథమిక హక్కులు, విధులు, వినియోగదారుల హక్కులు, మహిళలు మరియు బాలల రక్షణ చట్టాలను అర్థం చేసుకునేలా నిపుణులైన న్యాయవాదుల సమీక్షతో పాఠ్యాంశాలను ప్రచురిస్తాము.",
          bodyEn:
            "Our constitutional and legal awareness sections are reviewed by qualified legal practitioners so citizens can understand fundamental rights, statutory protections, and court procedures clearly.",
        },
      ]}
    />
  );
}
