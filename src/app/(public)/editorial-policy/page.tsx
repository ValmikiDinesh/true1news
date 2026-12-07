import { getServerLocale } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { StaticPolicyPage } from "@/components/layout/StaticPolicyPage";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title: locale === "te" ? "సంపాదకీయ విధానం" : "Editorial Policy",
    description: "TRUE1NEWS editorial independence, fact-checking, and legal review standards.",
    path: "/editorial-policy",
    locale,
  });
}

export default async function EditorialPolicyPage() {
  const locale = await getServerLocale();
  return (
    <StaticPolicyPage
      locale={locale}
      titleTe="సంపాదకీయ విధానం"
      titleEn="Editorial Policy"
      sections={[
        {
          headingTe: "నిజాయితీ మరియు వాస్తవ తనిఖీ",
          headingEn: "Accuracy and Fact-Checking",
          bodyTe:
            "TRUE1NEWS ప్రచురించే ప్రతి వార్తా కథనం ప్రాథమిక ఆధారాలు, అధికారిక ప్రకటనలు మరియు కోర్టు రికార్డుల ఆధారంగా సంపాదకీయ సమీక్ష తర్వాతే ప్రచురించబడుతుంది.",
          bodyEn:
            "Every report published by TRUE1NEWS undergoes editorial verification against primary official records, court orders, and verified sources prior to publication.",
        },
        {
          headingTe: "న్యాయ సమీక్ష తప్పనిసరి",
          headingEn: "Mandatory Legal Review",
          bodyTe:
            "భారత రాజ్యాంగ ఆర్టికల్స్ మరియు న్యాయ అవగాహన కథనాలు తప్పనిసరిగా అధీకృత న్యాయ సమీక్షకుని (Legal Reviewer) ఆమోదం పొందిన తర్వాత మాత్రమే ప్రజలకు అందుబాటులోకి వస్తాయి.",
          bodyEn:
            "Constitutional explanations and legal awareness articles must pass review and approval by an authorized Legal Reviewer before publication, with version history preserved.",
        },
        {
          headingTe: "AI ప్రెజెంటర్ పారదర్శకత",
          headingEn: "AI Presenter Disclosure",
          bodyTe:
            "భవిష్యత్తులో AI న్యూస్ ప్రెజెంటర్ వీడియోలు ఉపయోగించబడితే, మానవ సంపాదకీయ ఆమోదం తర్వాత స్పష్టమైన AI ప్రకటనతో మాత్రమే ప్రచురించబడతాయి.",
          bodyEn:
            "Any future AI-assisted news presenter bulletins require prior human editorial approval and carry clear audience disclosure.",
        },
      ]}
    />
  );
}
