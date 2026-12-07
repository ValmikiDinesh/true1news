import { getServerLocale } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { StaticPolicyPage } from "@/components/layout/StaticPolicyPage";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title: locale === "te" ? "నిబంధనలు & షరతులు" : "Terms and Conditions",
    description: "Terms of use for TRUE1NEWS digital platform.",
    path: "/terms",
    locale,
  });
}

export default async function TermsPage() {
  const locale = await getServerLocale();
  return (
    <StaticPolicyPage
      locale={locale}
      titleTe="నిబంధనలు & షరతులు"
      titleEn="Terms and Conditions"
      sections={[
        {
          headingTe: "వేదిక వినియోగం",
          headingEn: "Use of Platform",
          bodyTe:
            "TRUE1NEWS లోని వార్తలు, రాజ్యాంగ వివరణలు మరియు న్యాయ అవగాహన కథనాలు వ్యక్తిగత మరియు విద్యా ప్రయోజనాల కోసం మాత్రమే. అనుమతి లేకుండా వాణిజ్య పునఃప్రచురణ నిషేధం.",
          bodyEn:
            "News articles, constitutional explainers, and legal awareness materials on TRUE1NEWS are provided for informational and educational use. Unauthorized commercial republication is prohibited.",
        },
        {
          headingTe: "బౌద్ధిక సంపత్తి",
          headingEn: "Intellectual Property",
          bodyTe:
            "అధికారిక భారత రాజ్యాంగ పాఠ్యం ప్రజా పత్రంగా ఉంచబడుతుంది; TRUE1NEWS యొక్క తెలుగు అనువాదాలు మరియు విశ్లేషణలకు కాపీరైట్ వర్తిస్తుంది.",
          bodyEn:
            "Official Indian Constitutional texts remain public statutory texts; original Telugu translations, editorial commentary, and educational explainers are copyright TRUE1NEWS.",
        },
      ]}
    />
  );
}
