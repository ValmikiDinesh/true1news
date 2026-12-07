import { getServerLocale } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { StaticPolicyPage } from "@/components/layout/StaticPolicyPage";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title: locale === "te" ? "గోప్యతా విధానం" : "Privacy Policy",
    description: "TRUE1NEWS privacy practices, cookies, and analytics disclosure.",
    path: "/privacy-policy",
    locale,
  });
}

export default async function PrivacyPolicyPage() {
  const locale = await getServerLocale();
  return (
    <StaticPolicyPage
      locale={locale}
      titleTe="గోప్యతా విధానం"
      titleEn="Privacy Policy"
      sections={[
        {
          headingTe: "సమాచార సేకరణ",
          headingEn: "Information We Collect",
          bodyTe:
            "మీరు వార్తాలేఖకు సభ్యత్వం పొందినప్పుడు మాత్రమే మీ ఇమెయిల్ చిరునామా మరియు భాషా ప్రాధాన్యత సేకరించబడతాయి. భాష మార్పు కోసం ఒక సాధారణ ప్రాధాన్యత కుకీ ఉపయోగించబడుతుంది.",
          bodyEn:
            "We collect your email address and language preference only if you voluntarily subscribe to our newsletter. A lightweight preference cookie stores your Telugu/English reading selection.",
        },
        {
          headingTe: "డేటా భద్రత",
          headingEn: "Data Security",
          bodyTe:
            "మీ వ్యక్తిగత సమాచారాన్ని మేము మూడవ పక్షాలకు విక్రయించము లేదా అద్దెకు ఇవ్వము. అడ్మిన్ లాగిన్‌లు HTTP-only సురక్షిత కుకీలతో రక్షించబడతాయి.",
          bodyEn:
            "We never sell or rent subscriber data to third parties. Administrative authentication uses encrypted HTTP-only cookies and role-based server authorization.",
        },
      ]}
    />
  );
}
