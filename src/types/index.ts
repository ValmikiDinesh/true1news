export type Locale = "te" | "en";

export interface LocalizedText {
  te: string;
  en: string;
}

export type RoleSlug =
  | "super_admin"
  | "administrator"
  | "editor"
  | "journalist"
  | "legal_reviewer"
  | "video_manager";

export type Permission =
  | "dashboard:view"
  | "news:read"
  | "news:create"
  | "news:edit"
  | "news:review"
  | "news:approve"
  | "news:publish"
  | "news:delete"
  | "video:read"
  | "video:manage"
  | "video:sync"
  | "constitution:read"
  | "constitution:edit"
  | "constitution:review"
  | "constitution:publish"
  | "legal:read"
  | "legal:edit"
  | "legal:review"
  | "legal:publish"
  | "media:manage"
  | "users:manage"
  | "settings:manage"
  | "audit:view"
  | "ai_presenter:manage"
  | "ai_presenter:approve";

export type WorkflowStatus =
  | "draft"
  | "review"
  | "approved"
  | "published"
  | "scheduled"
  | "archived";

export type ProvisionStatus =
  | "operative"
  | "inserted"
  | "omitted"
  | "repealed"
  | "substituted"
  | "amended";

export const LEGAL_AWARENESS_DISCLAIMER_TE =
  "ఈ సమాచారం సాధారణ న్యాయ అవగాహన కోసం మాత్రమే. వ్యక్తిగత న్యాయ సలహాకు ప్రత్యామ్నాయం కాదు.";

export const LEGAL_AWARENESS_DISCLAIMER_EN =
  "This information is for general legal awareness only and is not a substitute for personal legal advice.";

export const NEWS_CATEGORIES_SEED = [
  { slug: "andhra-pradesh", te: "ఆంధ్రప్రదేశ్", en: "Andhra Pradesh", order: 1 },
  { slug: "telangana", te: "తెలంగాణ", en: "Telangana", order: 2 },
  { slug: "national", te: "జాతీయం", en: "National", order: 3 },
  { slug: "international", te: "అంతర్జాతీయం", en: "International", order: 4 },
  { slug: "politics", te: "రాజకీయాలు", en: "Politics", order: 5 },
  { slug: "judiciary", te: "న్యాయవ్యవస్థ & కోర్టులు", en: "Judiciary", order: 6 },
  { slug: "education", te: "విద్య", en: "Education", order: 7 },
  { slug: "business", te: "వ్యాపారం", en: "Business", order: 8 },
  { slug: "technology", te: "టెక్నాలజీ", en: "Technology", order: 9 },
  { slug: "entertainment", te: "వినోదం", en: "Entertainment", order: 10 },
  { slug: "sports", te: "క్రీడలు", en: "Sports", order: 11 },
] as const;

export const VIDEO_CATEGORIES_SEED = [
  { slug: "news-bulletins", te: "వార్తా బులెటిన్లు", en: "News Bulletins", order: 1 },
  { slug: "legal-explainers", te: "న్యాయ వివరణలు", en: "Legal Explainers", order: 2 },
  { slug: "constitution-education", te: "రాజ్యాంగ విద్య", en: "Constitution Education", order: 3 },
  { slug: "interviews", te: "ఇంటర్వ్యూలు", en: "Interviews", order: 4 },
] as const;

export const LEGAL_AWARENESS_TOPICS = [
  { slug: "fundamental-rights", te: "ప్రాథమిక హక్కులు", en: "Fundamental Rights" },
  { slug: "womens-rights", te: "మహిళా హక్కులు", en: "Women's Rights" },
  { slug: "childrens-rights", te: "బాలల హక్కులు", en: "Children's Rights" },
  { slug: "consumer-rights", te: "వినియోగదారుల హక్కులు", en: "Consumer Rights" },
  { slug: "cybercrime-awareness", te: "సైబర్ నేరాల అవగాహన", en: "Cybercrime Awareness" },
  { slug: "property-laws", te: "ఆస్తి చట్టాలు", en: "Property Laws" },
  { slug: "family-laws", te: "కుటుంబ చట్టాలు", en: "Family Laws" },
  { slug: "labour-laws", te: "కార్మిక చట్టాలు", en: "Labour Laws" },
  { slug: "criminal-law-awareness", te: "క్రిమినల్ చట్ట అవగాహన", en: "Criminal Law Awareness" },
  { slug: "civil-law-awareness", te: "సివిల్ చట్ట అవగాహన", en: "Civil Law Awareness" },
  { slug: "rti", te: "సమాచార హక్కు (RTI)", en: "Right to Information (RTI)" },
  { slug: "police-procedures", te: "పోలీసు విధానాలు", en: "Police Procedures" },
  { slug: "court-procedures", te: "కోర్టు విధానాలు", en: "Court Procedures" },
  { slug: "legal-aid", te: "ఉచిత న్యాయ సహాయం", en: "Legal Aid" },
  { slug: "important-court-judgments", te: "ముఖ్యమైన కోర్టు తీర్పులు", en: "Important Court Judgments" },
] as const;
