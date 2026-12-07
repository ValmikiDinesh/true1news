import { connectDB } from "./mongoose";
import { Role } from "@/models/Role";
import { NewsCategory } from "@/models/NewsCategory";
import { VideoCategory } from "@/models/VideoCategory";
import { ConstitutionPart } from "@/models/ConstitutionPart";
import { ConstitutionSchedule } from "@/models/ConstitutionSchedule";
import { SiteSetting } from "@/models/SiteSetting";
import { ROLE_DEFINITIONS } from "@/lib/auth/permissions";
import { NEWS_CATEGORIES_SEED, VIDEO_CATEGORIES_SEED, type RoleSlug } from "@/types";

const CONSTITUTION_PARTS_STRUCTURE = [
  { partNumber: "I", slug: "part-1", te: "భాగం I — సంఘం మరియు దాని భూభాగం", en: "Part I — The Union and its Territory", articleRange: "Articles 1 – 4", sortOrder: 1, isOmitted: false },
  { partNumber: "II", slug: "part-2", te: "భాగం II — పౌరసత్వం", en: "Part II — Citizenship", articleRange: "Articles 5 – 11", sortOrder: 2, isOmitted: false },
  { partNumber: "III", slug: "part-3", te: "భాగం III — ప్రాథమిక హక్కులు", en: "Part III — Fundamental Rights", articleRange: "Articles 12 – 35", sortOrder: 3, isOmitted: false },
  { partNumber: "IV", slug: "part-4", te: "భాగం IV — ఆదేశిక సూత్రాలు", en: "Part IV — Directive Principles of State Policy", articleRange: "Articles 36 – 51", sortOrder: 4, isOmitted: false },
  { partNumber: "IVA", slug: "part-4a", te: "భాగం IVA — ప్రాథమిక విధులు", en: "Part IVA — Fundamental Duties", articleRange: "Article 51A", sortOrder: 5, isOmitted: false },
  { partNumber: "V", slug: "part-5", te: "భాగం V — కేంద్ర ప్రభుత్వం", en: "Part V — The Union", articleRange: "Articles 52 – 151", sortOrder: 6, isOmitted: false },
  { partNumber: "VI", slug: "part-6", te: "భాగం VI — రాష్ట్ర ప్రభుత్వాలు", en: "Part VI — The States", articleRange: "Articles 152 – 237", sortOrder: 7, isOmitted: false },
  { partNumber: "VII", slug: "part-7", te: "భాగం VII — మొదటి షెడ్యూల్‌లోని బి-భాగపు రాష్ట్రాలు (రద్దు చేయబడింది)", en: "Part VII — The States in Part B of the First Schedule (Repealed)", articleRange: "Article 238 (Repealed)", sortOrder: 8, isOmitted: true },
  { partNumber: "VIII", slug: "part-8", te: "భాగం VIII — కేంద్రపాలిత ప్రాంతాలు", en: "Part VIII — The Union Territories", articleRange: "Articles 239 – 242", sortOrder: 9, isOmitted: false },
  { partNumber: "IX", slug: "part-9", te: "భాగం IX — పంచాయతీలు", en: "Part IX — The Panchayats", articleRange: "Articles 243 – 243O", sortOrder: 10, isOmitted: false },
  { partNumber: "IXA", slug: "part-9a", te: "భాగం IXA — మున్సిపాలిటీలు", en: "Part IXA — The Municipalities", articleRange: "Articles 243P – 243ZG", sortOrder: 11, isOmitted: false },
  { partNumber: "IXB", slug: "part-9b", te: "భాగం IXB — సహకార సంఘాలు", en: "Part IXB — The Co-operative Societies", articleRange: "Articles 243ZH – 243ZT", sortOrder: 12, isOmitted: false },
  { partNumber: "X", slug: "part-10", te: "భాగం X — షెడ్యూల్డ్ మరియు గిరిజన ప్రాంతాలు", en: "Part X — The Scheduled and Tribal Areas", articleRange: "Articles 244 – 244A", sortOrder: 13, isOmitted: false },
  { partNumber: "XI", slug: "part-11", te: "భాగం XI — కేంద్ర, రాష్ట్రాల మధ్య సంబంధాలు", en: "Part XI — Relations between the Union and the States", articleRange: "Articles 245 – 263", sortOrder: 14, isOmitted: false },
  { partNumber: "XII", slug: "part-12", te: "భాగం XII — ఆర్థికం, ఆస్తి, ఒప్పందాలు & దావాలు", en: "Part XII — Finance, Property, Contracts and Suits", articleRange: "Articles 264 – 300A", sortOrder: 15, isOmitted: false },
  { partNumber: "XIII", slug: "part-13", te: "భాగం XIII — భారతదేశంలో వ్యాపారం, వాణిజ్యం", en: "Part XIII — Trade, Commerce and Intercourse within the Territory of India", articleRange: "Articles 301 – 307", sortOrder: 16, isOmitted: false },
  { partNumber: "XIV", slug: "part-14", te: "భాగం XIV — కేంద్ర, రాష్ట్రాల క్రింద సేవలు", en: "Part XIV — Services under the Union and the States", articleRange: "Articles 308 – 323", sortOrder: 17, isOmitted: false },
  { partNumber: "XIVA", slug: "part-14a", te: "భాగం XIVA — ట్రిబ్యునళ్లు", en: "Part XIVA — Tribunals", articleRange: "Articles 323A – 323B", sortOrder: 18, isOmitted: false },
  { partNumber: "XV", slug: "part-15", te: "భాగం XV — ఎన్నికలు", en: "Part XV — Elections", articleRange: "Articles 324 – 329A", sortOrder: 19, isOmitted: false },
  { partNumber: "XVI", slug: "part-16", te: "భాగం XVI — కొన్ని వర్గాలకు ప్రత్యేక నిబంధనలు", en: "Part XVI — Special Provisions Relating to Certain Classes", articleRange: "Articles 330 – 342A", sortOrder: 20, isOmitted: false },
  { partNumber: "XVII", slug: "part-17", te: "భాగం XVII — అధికార భాష", en: "Part XVII — Official Language", articleRange: "Articles 343 – 351", sortOrder: 21, isOmitted: false },
  { partNumber: "XVIII", slug: "part-18", te: "భాగం XVIII — అత్యవసర నిబంధనలు", en: "Part XVIII — Emergency Provisions", articleRange: "Articles 352 – 360", sortOrder: 22, isOmitted: false },
  { partNumber: "XIX", slug: "part-19", te: "భాగం XIX — వివిధ నిబంధనలు", en: "Part XIX — Miscellaneous", articleRange: "Articles 361 – 367", sortOrder: 23, isOmitted: false },
  { partNumber: "XX", slug: "part-20", te: "భాగం XX — రాజ్యాంగ సవరణ", en: "Part XX — Amendment of the Constitution", articleRange: "Article 368", sortOrder: 24, isOmitted: false },
  { partNumber: "XXI", slug: "part-21", te: "భాగం XXI — తాత్కాలిక, పరివర్తన మరియు ప్రత్యేక నిబంధనలు", en: "Part XXI — Temporary, Transitional and Special Provisions", articleRange: "Articles 369 – 392", sortOrder: 25, isOmitted: false },
  { partNumber: "XXII", slug: "part-22", te: "భాగం XXII — సంక్షిప్త నామం, ప్రారంభం, అధికారిక హిందీ పాఠ్యం & రద్దులు", en: "Part XXII — Short Title, Commencement, Authoritative Text in Hindi and Repeals", articleRange: "Articles 393 – 395", sortOrder: 26, isOmitted: false },
];

const CONSTITUTION_SCHEDULES_STRUCTURE = [
  { scheduleNumber: 1, slug: "schedule-1", te: "మొదటి షెడ్యూల్ — రాష్ట్రాలు మరియు కేంద్రపాలిత ప్రాంతాలు", en: "First Schedule — States and Union Territories", relatedArticles: ["1", "4"] },
  { scheduleNumber: 2, slug: "schedule-2", te: "రెండవ షెడ్యూల్ — రాజ్యాంగ పదవుల వేతనాలు & భత్యాలు", en: "Second Schedule — Emoluments, Allowances and Privileges", relatedArticles: ["59", "65", "75", "97", "125", "148", "158", "164", "186", "221"] },
  { scheduleNumber: 3, slug: "schedule-3", te: "మూడవ షెడ్యూల్ — ప్రమాణ స్వీకార నమూనాలు", en: "Third Schedule — Forms of Oaths or Affirmations", relatedArticles: ["75", "84", "99", "124", "146", "173", "188", "219"] },
  { scheduleNumber: 4, slug: "schedule-4", te: "నాలుగవ షెడ్యూల్ — రాజ్యసభ సీట్ల కేటాయింపు", en: "Fourth Schedule — Allocation of Seats in the Council of States", relatedArticles: ["4", "80"] },
  { scheduleNumber: 5, slug: "schedule-5", te: "ఐదవ షెడ్యూల్ — షెడ్యూల్డ్ ప్రాంతాలు మరియు షెడ్యూల్డ్ తెగల పాలన", en: "Fifth Schedule — Administration and Control of Scheduled Areas and Scheduled Tribes", relatedArticles: ["244"] },
  { scheduleNumber: 6, slug: "schedule-6", te: "ఆరవ షెడ్యూల్ — ఈశాన్య రాష్ట్రాల గిరిజన ప్రాంతాల పాలన", en: "Sixth Schedule — Administration of Tribal Areas in Assam, Meghalaya, Tripura and Mizoram", relatedArticles: ["244", "275"] },
  { scheduleNumber: 7, slug: "schedule-7", te: "ఏడవ షెడ్యూల్ — కేంద్ర, రాష్ట్ర, ఉమ్మడి జాబితాలు", en: "Seventh Schedule — Union, State, and Concurrent Lists", relatedArticles: ["246"] },
  { scheduleNumber: 8, slug: "schedule-8", te: "ఎనిమిదవ షెడ్యూల్ — గుర్తించబడిన అధికార భాషలు", en: "Eighth Schedule — Languages", relatedArticles: ["344", "351"] },
  { scheduleNumber: 9, slug: "schedule-9", te: "తొమ్మిదవ షెడ్యూల్ — కొన్ని చట్టాలు & నిబంధనల ధృవీకరణ", en: "Ninth Schedule — Validation of Certain Acts and Regulations", relatedArticles: ["31B"], addedByAmendment: "1st Amendment Act, 1951" },
  { scheduleNumber: 10, slug: "schedule-10", te: "పదవ షెడ్యూల్ — పార్టీ ఫిరాయింపుల నిరోధక చట్టం", en: "Tenth Schedule — Disqualification on Ground of Defection", relatedArticles: ["102", "191"], addedByAmendment: "52nd Amendment Act, 1985" },
  { scheduleNumber: 11, slug: "schedule-11", te: "పదకొండవ షెడ్యూల్ — పంచాయతీల అధికారాలు & విధులు", en: "Eleventh Schedule — Powers, Authority and Responsibilities of Panchayats", relatedArticles: ["243G"], addedByAmendment: "73rd Amendment Act, 1992" },
  { scheduleNumber: 12, slug: "schedule-12", te: "పన్నెండవ షెడ్యూల్ — మున్సిపాలిటీల అధికారాలు & విధులు", en: "Twelfth Schedule — Powers, Authority and Responsibilities of Municipalities", relatedArticles: ["243W"], addedByAmendment: "74th Amendment Act, 1992" },
];

export async function ensureSystemTaxonomy(): Promise<void> {
  const conn = await connectDB();
  if (!conn) return;

  // Upsert RBAC Roles
  for (const slug of Object.keys(ROLE_DEFINITIONS) as RoleSlug[]) {
    const def = ROLE_DEFINITIONS[slug];
    await Role.updateOne(
      { slug },
      {
        $setOnInsert: { slug, isSystem: true },
        $set: {
          name: def.name,
          description: def.description,
          permissions: def.permissions,
        },
      },
      { upsert: true }
    );
  }

  // Upsert 11 News Categories
  for (const cat of NEWS_CATEGORIES_SEED) {
    await NewsCategory.updateOne(
      { slug: cat.slug },
      {
        $setOnInsert: {
          slug: cat.slug,
          name: { te: cat.te, en: cat.en },
          order: cat.order,
          isActive: true,
          showInNav: true,
        },
      },
      { upsert: true }
    );
  }

  // Upsert Video Categories
  for (const vcat of VIDEO_CATEGORIES_SEED) {
    await VideoCategory.updateOne(
      { slug: vcat.slug },
      {
        $setOnInsert: {
          slug: vcat.slug,
          name: { te: vcat.te, en: vcat.en },
          order: vcat.order,
          isActive: true,
        },
      },
      { upsert: true }
    );
  }

  // Upsert Constitutional Parts structural index
  for (const part of CONSTITUTION_PARTS_STRUCTURE) {
    await ConstitutionPart.updateOne(
      { partNumber: part.partNumber },
      {
        $setOnInsert: {
          partNumber: part.partNumber,
          slug: part.slug,
          title: { te: part.te, en: part.en },
          articleRange: part.articleRange,
          sortOrder: part.sortOrder,
          isOmitted: part.isOmitted,
        },
      },
      { upsert: true }
    );
  }

  // Upsert 12 Schedules structural index
  for (const sch of CONSTITUTION_SCHEDULES_STRUCTURE) {
    await ConstitutionSchedule.updateOne(
      { scheduleNumber: sch.scheduleNumber },
      {
        $setOnInsert: {
          scheduleNumber: sch.scheduleNumber,
          slug: sch.slug,
          title: { te: sch.te, en: sch.en },
          relatedArticles: sch.relatedArticles,
          addedByAmendment: sch.addedByAmendment || "",
        },
      },
      { upsert: true }
    );
  }

  // Default site settings if absent
  await SiteSetting.updateOne(
    { key: "editorial_contact" },
    {
      $setOnInsert: {
        key: "editorial_contact",
        value: {
          email: "editorial@true1news.in",
          officeLocationTe: "హైదరాబాద్ & విజయవాడ",
          officeLocationEn: "Hyderabad & Vijayawada",
        },
      },
    },
    { upsert: true }
  );
}
