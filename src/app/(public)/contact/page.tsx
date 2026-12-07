import { getServerLocale } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { StaticPolicyPage } from "@/components/layout/StaticPolicyPage";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title: locale === "te" ? "సంప్రదించండి" : "Contact Us",
    description: "Contact TRUE1NEWS editorial desk and legal education team.",
    path: "/contact",
    locale,
  });
}

export default async function ContactPage() {
  const locale = await getServerLocale();
  return (
    <StaticPolicyPage
      locale={locale}
      titleTe="మమ్మల్ని సంప్రదించండి"
      titleEn="Contact TRUE1NEWS"
      sections={[
        {
          headingTe: "సంపాదకీయ విభాగం",
          headingEn: "Editorial Desk",
          bodyTe:
            "వార్తా సమాచారం, దిద్దుబాటు అభ్యర్థనలు లేదా ప్రెస్ రిలీజ్‌ల కోసం: editorial@true1news.in ద్వారా మమ్మల్ని సంప్రదించండి.",
          bodyEn:
            "For news tips, editorial inquiries, or corrections requests, reach our newsroom at editorial@true1news.in.",
        },
        {
          headingTe: "న్యాయ విద్య & అభిప్రాయాలు",
          headingEn: "Legal Education & Feedback",
          bodyTe:
            "రాజ్యాంగ వివరణలు లేదా న్యాయ అవగాహన కథనాలపై సూచనలకు సంపాదకీయ బృందానికి ఇమెయిల్ పంపండి. గమనిక: ఈ వేదిక ద్వారా వ్యక్తిగత న్యాయ సలహా అందించబడదు.",
          bodyEn:
            "For feedback on constitutional explainers or legal awareness topics, email our editorial desk. Please note that TRUE1NEWS does not provide individual legal representation or personal legal advice via email.",
        },
      ]}
    />
  );
}
