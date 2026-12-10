import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { ensureSystemTaxonomy } from "@/lib/db/bootstrap";
import { hashPassword } from "@/lib/auth/password";
import {
  User,
  Role,
  NewsCategory,
  NewsArticle,
  VideoCategory,
  Video,
  ConstitutionPart,
  ConstitutionArticle,
  LegalArticle,
  MediaAsset,
} from "@/models";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

async function run() {
  loadEnvLocal();
  process.env.MONGODB_URI =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/true1news";

  const conn = await connectDB();
  if (!conn) {
    throw new Error("Could not connect to MongoDB");
  }
  await ensureSystemTaxonomy();

  let editorUser = await User.findOne({ isDeleted: false }).sort({ createdAt: 1 });
  if (!editorUser) {
    const adminRole = await Role.findOne({ slug: "super_admin" });
    editorUser = await User.create({
      name: "TRUE1NEWS Editorial Desk",
      email: "editorial@true1news.in",
      passwordHash: await hashPassword("ChangeMeImmediately#2026"),
      roleSlug: "super_admin",
      roleId: adminRole?._id,
      title: "Founder & Managing Advocate",
      isActive: true,
    });
    console.log("Created default editorial user: editorial@true1news.in");
  }

  const categories = await NewsCategory.find().lean();
  const catMap = new Map(categories.map((c) => [c.slug, c._id]));

  const mediaSamples = [
    { url: "/images/samples/judiciary-desk.png", altTe: "న్యాయవ్యవస్థ వార్తల కవర్", altEn: "Judiciary Desk Cover" },
    { url: "/images/samples/andhra-desk.png", altTe: "ఆంధ్రప్రదేశ్ వార్తల కవర్", altEn: "Andhra Pradesh News Cover" },
    { url: "/images/samples/telangana-desk.png", altTe: "తెలంగాణ వార్తల కవర్", altEn: "Telangana News Cover" },
    { url: "/images/samples/constitution-desk.png", altTe: "భారత రాజ్యాంగం కవర్", altEn: "Constitution of India Cover" },
  ];

  for (const m of mediaSamples) {
    await MediaAsset.updateOne(
      { url: m.url },
      {
        $setOnInsert: {
          url: m.url,
          provider: "local",
          mimeType: "image/png",
          altTe: m.altTe,
          altEn: m.altEn,
          uploadedBy: editorUser._id,
        },
      },
      { upsert: true }
    );
  }

  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000);

  const sampleNews = [
    {
      slug: "supreme-court-digital-legal-aid-citizen-access-2026",
      title: {
        te: "ప్రతి పౌరుడికీ సులభంగా ఉచిత న్యాయ సహాయం: రాజ్యాంగ విలువలపై ప్రత్యేక మార్గదర్శకాలు",
        en: "Expanding Free Legal Aid & Constitutional Literacy for Citizens Across States",
      },
      summary: {
        te: "ఆర్టికల్ 39A ప్రకారం అర్హులైన పౌరులకు న్యాయ సహాయ సేవలను వేగవంతం చేయడంపై న్యాయ సేవల సంస్థల దృష్టి.",
        en: "Legal services authorities emphasize faster access to free legal aid under Article 39A and digital awareness portals.",
      },
      content: {
        te: "<p>భారత రాజ్యాంగంలోని ఆర్టికల్ 39A ప్రకారం ఆర్థికంగా వెనుకబడిన పౌరులకు సమాన న్యాయం అందించడం రాజ్య బాధ్యత. జిల్లా మరియు మండల స్థాయిలో ఉచిత న్యాయ సహాయ కేంద్రాల ద్వారా పౌరులకు తక్షణ మార్గదర్శకత్వం అందించేందుకు ప్రత్యేక కార్యక్రమాలు నిర్వహిస్తున్నారు.</p><p>తెలుగు మరియు ఆంగ్ల భాషల్లో రాజ్యాంగ హక్కులు, పోలీసు విధానాలు, వినియోగదారుల హక్కులపై సరళమైన అవగాహన పెంచడం ద్వారా సామాన్యులు కోర్టు విధానాలను సులభంగా అర్థం చేసుకోవచ్చని న్యాయ నిపుణులు పేర్కొంటున్నారు.</p>",
        en: "<p>Under Article 39A of the Constitution of India, equal justice and free legal aid remain core pillars of citizen empowerment. Legal services committees across districts are expanding outreach so citizens understand how to seek timely assistance.</p><p>Bilingual educational portals in Telugu and English bridge the gap between complex statutory language and everyday civic rights.</p>",
      },
      categorySlug: "judiciary",
      featuredImage: { url: "/images/samples/judiciary-desk.png", altTe: "న్యాయవ్యవస్థ డెస్క్", altEn: "Judiciary Desk" },
      youtubeUrl: "https://www.youtube.com/watch?v=M7lc1UVf-VE",
      youtubeVideoId: "M7lc1UVf-VE",
      isBreaking: true,
      isFeatured: true,
      publishedAt: hoursAgo(1),
      views: 420,
    },
    {
      slug: "andhra-pradesh-e-courts-citizen-status-portal-update",
      title: {
        te: "ఆంధ్రప్రదేశ్: జిల్లా కోర్టుల్లో డిజిటల్ కేస్ ట్రాకింగ్ మరియు ఆన్‌లైన్ సేవల విస్తరణ",
        en: "Andhra Pradesh Expands Digital Case Tracking Services Across District Courts",
      },
      summary: {
        te: "కక్షిదారులు తమ కేసు స్థితిగతులను మరియు తీర్పుల కాపీలను వేగంగా పొందేలా ఆధునిక సేవలు.",
        en: "Litigants gain faster digital access to daily cause lists, case status updates, and certified order copies.",
      },
      content: {
        te: "<p>ఆంధ్రప్రదేశ్ రాష్ట్రవ్యాప్తంగా ఉన్న జిల్లా మరియు తాలూకా కోర్టుల్లో డిజిటల్ సేవలను మరింత బలోపేతం చేస్తున్నారు. పౌరులు తమ మొబైల్ లేదా సమీప ఇ-సేవా కేంద్రాల ద్వారా కేసు వివరాలు తెలుసుకునే సదుపాయం కల్పిస్తున్నారు.</p>",
        en: "<p>District and taluk courts across Andhra Pradesh are strengthening e-Court kiosks and online case-tracking tools to save time for litigants and advocates.</p>",
      },
      categorySlug: "andhra-pradesh",
      featuredImage: { url: "/images/samples/andhra-desk.png", altTe: "ఆంధ్రప్రదేశ్ వార్తలు", altEn: "Andhra Pradesh News" },
      isBreaking: true,
      isFeatured: false,
      publishedAt: hoursAgo(2),
      views: 315,
    },
    {
      slug: "telangana-cyber-crime-helpline-1930-awareness-drive",
      title: {
        te: "తెలంగాణ: ఆన్‌లైన్ మోసాలపై తక్షణ ఫిర్యాదుకు 1930 హెల్ప్‌లైన్ అవగాహన కార్యక్రమం",
        en: "Telangana Launches Statewide Citizen Awareness Drive on Cybercrime Helpline 1930",
      },
      summary: {
        te: "డిజిటల్ అరెస్ట్ మోసాలు మరియు యూపీఐ స్కామ్‌ల బారిన పడకుండా తీసుకోవాల్సిన జాగ్రత్తలపై ప్రత్యేక సూచనలు.",
        en: "Police and legal literacy volunteers highlight immediate reporting steps via 1930 and cybercrime.gov.in.",
      },
      content: {
        te: "<p>సైబర్ నేరగాళ్ల మోసాలను అరికట్టేందుకు తెలంగాణలో విస్తృత అవగాహన కార్యక్రమాలు చేపడుతున్నారు. ఆర్థిక మోసం జరిగిన వెంటనే గోల్డెన్ అవర్‌లో 1930 నంబర్‌కు లేదా cybercrime.gov.in పోర్టల్‌లో ఫిర్యాదు చేస్తే బ్యాంకు ఖాతాలను తక్షణమే ఫ్రీజ్ చేయవచ్చని అధికారులు తెలిపారు.</p>",
        en: "<p>Authorities in Telangana emphasized immediate reporting during the golden hour via national cyber helpline 1930 and cybercrime.gov.in to freeze fraudulent transactions.</p>",
      },
      categorySlug: "telangana",
      featuredImage: { url: "/images/samples/telangana-desk.png", altTe: "తెలంగాణ వార్తలు", altEn: "Telangana News" },
      isBreaking: false,
      isFeatured: false,
      publishedAt: hoursAgo(4),
      views: 280,
    },
    {
      slug: "constitution-day-civic-literacy-schools-colleges-india",
      title: {
        te: "జాతీయం: విద్యా సంస్థల్లో రాజ్యాంగ పీఠిక పఠనం మరియు ప్రాథమిక విధులపై అవగాహన",
        en: "National: Educational Institutions Highlight Constitutional Preamble and Fundamental Duties",
      },
      summary: {
        te: "విద్యార్థుల్లో రాజ్యాంగ విలువలు, పౌర హక్కులు మరియు బాధ్యతలపై చైతన్యం పెంచేందుకు ప్రత్యేక సెమినార్లు.",
        en: "Universities and schools organize civic literacy sessions explaining the Preamble, rights, and duties.",
      },
      content: {
        te: "<p>దేశవ్యాప్తంగా పాఠశాలలు మరియు కళాశాలల్లో భారత రాజ్యాంగ పీఠిక, ప్రాథమిక హక్కులు మరియు ఆర్టికల్ 51A లోని ప్రాథమిక విధులపై ప్రత్యేక చర్చా కార్యక్రమాలు నిర్వహించబడుతున్నాయి.</p>",
        en: "<p>Schools and colleges across India are conducting workshops on the Preamble, Fundamental Rights, and Fundamental Duties under Article 51A.</p>",
      },
      categorySlug: "national",
      featuredImage: { url: "/images/samples/constitution-desk.png", altTe: "భారత రాజ్యాంగం", altEn: "Constitution of India" },
      isBreaking: false,
      isFeatured: false,
      publishedAt: hoursAgo(6),
      views: 195,
    },
    {
      slug: "law-admissions-legal-education-curriculum-updates",
      title: {
        te: "విద్య: న్యాయ విద్యలో రాజ్యాంగ విశ్లేషణ మరియు ప్రాక్టికల్ కోర్టు శిక్షణకు ప్రాధాన్యత",
        en: "Education: Law Colleges Emphasize Constitutional Analysis and Practical Court Training",
      },
      summary: {
        te: "కొత్త విద్యా సంవత్సరంలో మూట్ కోర్టులు మరియు న్యాయ సహాయ క్లినిక్‌ల విస్తరణ.",
        en: "Legal aid clinics and moot court training receive renewed focus across university law faculties.",
      },
      content: {
        te: "<p>న్యాయ విద్యార్థులు పట్టభద్రులయ్యే నాటికి కోర్టు విధానాలు మరియు రాజ్యాంగ ఆర్టికల్స్‌పై లోతైన అవగాహన పొందేలా క్లినికల్ లీగల్ ఎడ్యుకేషన్‌కు ప్రాధాన్యత పెరుగుతోంది.</p>",
        en: "<p>Law faculties are expanding legal aid clinics and moot court programs to build strong constitutional and procedural grounding.</p>",
      },
      categorySlug: "education",
      featuredImage: { url: "/images/samples/judiciary-desk.png", altTe: "విద్య డెస్క్", altEn: "Education Desk" },
      isBreaking: false,
      isFeatured: false,
      publishedAt: hoursAgo(9),
      views: 140,
    },
    {
      slug: "digital-public-infrastructure-citizen-rti-portals",
      title: {
        te: "టెక్నాలజీ: ఆన్‌లైన్ సమాచార హక్కు (RTI) మరియు పౌర సేవల పోర్టళ్ల సులభ వినియోగం",
        en: "Technology: Online RTI Filing and Digital Citizen Service Portals Simplify Governance",
      },
      summary: {
        te: "డిజిటల్ వేదికల ద్వారా పారదర్శకతను పెంచుతున్న పౌర సేవలు.",
        en: "Digital governance portals streamline transparent public record requests and grievance tracking.",
      },
      content: {
        te: "<p>సమాచార హక్కు చట్టం కింద ఆన్‌లైన్ ద్వారా దరఖాస్తులు సమర్పించే విధానం పౌరులకు ఎంతో సమయాన్ని ఆదా చేస్తోంది.</p>",
        en: "<p>Online RTI portals allow citizens to submit applications and track responses transparently without physical visits.</p>",
      },
      categorySlug: "technology",
      featuredImage: { url: "/images/samples/telangana-desk.png", altTe: "టెక్నాలజీ డెస్క్", altEn: "Technology Desk" },
      youtubeUrl: "https://youtu.be/M7lc1UVf-VE",
      youtubeVideoId: "M7lc1UVf-VE",
      isBreaking: false,
      isFeatured: false,
      publishedAt: hoursAgo(12),
      views: 110,
    },
  ];

  for (const item of sampleNews) {
    const catId = catMap.get(item.categorySlug);
    if (!catId) continue;
    await NewsArticle.updateOne(
      { slug: item.slug },
      {
        $setOnInsert: {
          ...item,
          category: catId,
          authorName: { te: "TRUE1NEWS న్యూస్ డెస్క్", en: "TRUE1NEWS Editorial Desk" },
          status: "published",
          createdBy: editorUser._id,
          approvedBy: editorUser._id,
          isDeleted: false,
        },
      },
      { upsert: true }
    );
  }

  // Sample Videos
  const vCatMap = new Map(
    (await VideoCategory.find().lean()).map((v) => [v.slug, v._id])
  );
  const sampleVideos = [
    {
      slug: "constitution-article-21-explained-telugu",
      youtubeUrl: "https://www.youtube.com/watch?v=M7lc1UVf-VE",
      youtubeVideoId: "M7lc1UVf-VE",
      title: {
        te: "భారత రాజ్యాంగం ఆర్టికల్ 21 — జీవించే హక్కు సరళమైన వివరణ",
        en: "Article 21 of the Constitution of India — Right to Life Explained",
      },
      description: {
        te: "ఆర్టికల్ 21 ప్రాముఖ్యత మరియు సుప్రీంకోర్టు తీర్పుల వివరణ.",
        en: "Educational overview of Article 21 and landmark Supreme Court interpretations.",
      },
      categorySlug: "constitution-education",
      thumbnailUrl: "https://i.ytimg.com/vi/M7lc1UVf-VE/hqdefault.jpg",
      isFeatured: true,
      isPublished: true,
      publishedAt: hoursAgo(3),
    },
    {
      slug: "free-legal-aid-citizen-rights-explainer",
      youtubeUrl: "https://youtu.be/M7lc1UVf-VE",
      youtubeVideoId: "M7lc1UVf-VE",
      title: {
        te: "ఉచిత న్యాయ సహాయం పొందే విధానం — పౌరుల హక్కులు",
        en: "How Citizens Can Access Free Legal Aid — Legal Explainer",
      },
      description: {
        te: "న్యాయ సేవల ప్రాధికార సంస్థల ద్వారా ఉచిత న్యాయ సహాయం పొందే ప్రక్రియ.",
        en: "Step-by-step awareness guide on seeking free legal representation.",
      },
      categorySlug: "legal-explainers",
      thumbnailUrl: "https://i.ytimg.com/vi/M7lc1UVf-VE/hqdefault.jpg",
      isFeatured: true,
      isPublished: true,
      publishedAt: hoursAgo(8),
    },
  ];

  for (const v of sampleVideos) {
    await Video.updateOne(
      { slug: v.slug },
      {
        $setOnInsert: {
          ...v,
          category: vCatMap.get(v.categorySlug) || null,
          sourceType: "manual",
          addedBy: editorUser._id,
          isDeleted: false,
        },
      },
      { upsert: true }
    );
  }

  // Factual Constitution Articles (Article 14 & Article 21)
  const part3 = await ConstitutionPart.findOne({ partNumber: "III" });
  const sampleConstitution = [
    {
      articleNumber: "14",
      sortOrder: 14,
      slug: "article-14",
      part: part3?._id || null,
      partNumber: "III",
      title: {
        te: "చట్టం ముందు సమానత్వం",
        en: "Equality before law",
      },
      provisionStatus: "operative",
      officialEnglishText:
        "The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India.",
      teluguTranslation:
        "భారతదేశ భూభాగంలో ఏ వ్యక్తికైనా చట్టం ముందు సమానత్వాన్ని గాని, చట్టాల సమాన రక్షణను గాని రాజ్యం నిరాకరించరాదు.",
      simpleExplanation: {
        te: "చట్టం దృష్టిలో ధనిక, పేద, పదవి లేదా హోదా అనే భేదం లేకుండా ప్రతి ఒక్కరూ సమానమే. ఒకే నేరానికి లేదా పరిస్థితికి అందరికీ సమాన నియమాలు వర్తిస్తాయి.",
        en: "Every person within India—citizens and non-citizens alike—is subject to the same ordinary laws and entitled to equal protection without arbitrary discrimination.",
      },
      detailedExplanation: {
        te: "ఆర్టికల్ 14 రెండు ముఖ్యమైన భావనలను కలిగి ఉంది: (1) 'చట్టం ముందు సమానత్వం' (Equality before law), అంటే ఎవరూ చట్టానికి అతీతులు కారు; (2) 'చట్టాల సమాన రక్షణ' (Equal protection of laws), అంటే సమాన పరిస్థితుల్లో ఉన్న వ్యక్తులను సమానంగా చూడాలి.",
        en: "Article 14 combines the negative concept of 'Equality before law' (absence of special privilege) with the positive concept of 'Equal protection of the laws' (equal treatment in equal circumstances, permitting reasonable classification).",
      },
      sourceCitations: ["Constitution of India, Part III — Fundamental Rights"],
      lastVerifiedDate: now,
      status: "published",
      publishedAt: now,
      version: 1,
      createdBy: editorUser._id,
      reviewedBy: editorUser._id,
      approvedBy: editorUser._id,
      isDeleted: false,
    },
    {
      articleNumber: "21",
      sortOrder: 21,
      slug: "article-21",
      part: part3?._id || null,
      partNumber: "III",
      title: {
        te: "జీవించే మరియు వ్యక్తిగత స్వేచ్ఛ హక్కు రక్షణ",
        en: "Protection of life and personal liberty",
      },
      provisionStatus: "operative",
      officialEnglishText:
        "No person shall be deprived of his life or personal liberty except according to procedure established by law.",
      teluguTranslation:
        "చట్టం ద్వారా నిర్దేశించిన ప్రక్రియ ప్రకారం తప్ప, ఏ వ్యక్తినీ అతని ప్రాణం నుండి లేదా వ్యక్తిగత స్వేచ్ఛ నుండి వంచించరాదు.",
      simpleExplanation: {
        te: "చట్టపరమైన, న్యాయమైన ప్రక్రియ లేకుండా ప్రభుత్వం ఎవరి ప్రాణాన్నైనా లేదా స్వేచ్ఛనైనా హరించలేదు. గౌరవప్రదంగా జీవించే హక్కు, గోప్యత హక్కు ఇందులో భాగమే.",
        en: "No one can be deprived of life or personal liberty except by a fair, just, and reasonable legal procedure. Courts have held it includes dignity, privacy, clean environment, and timely justice.",
      },
      detailedExplanation: {
        te: "మేనకా గాంధీ కేసు తర్వాత సుప్రీంకోర్టు ఆర్టికల్ 21 పరిధిని విస్తృతంగా వ్యాఖ్యానించింది. చట్టం ద్వారా నిర్దేశించిన ప్రక్రియ న్యాయబద్ధంగా, హేతుబద్ధంగా ఉండాలని స్పష్టం చేసింది.",
        en: "Following Maneka Gandhi v. Union of India, any procedure depriving life or personal liberty must be fair, just, and reasonable, not arbitrary.",
      },
      sourceCitations: ["Constitution of India, Part III — Article 21"],
      lastVerifiedDate: now,
      status: "published",
      publishedAt: now,
      version: 1,
      createdBy: editorUser._id,
      reviewedBy: editorUser._id,
      approvedBy: editorUser._id,
      isDeleted: false,
    },
  ];

  for (const ca of sampleConstitution) {
    await ConstitutionArticle.updateOne(
      { articleNumber: ca.articleNumber },
      { $setOnInsert: ca },
      { upsert: true }
    );
  }

  // Sample Legal Awareness Articles
  const sampleLegal = [
    {
      slug: "right-to-information-how-to-file-rti-guide",
      topicSlug: "rti",
      title: {
        te: "సమాచార హక్కు చట్టం (RTI) 2005 — దరఖాస్తు చేసే విధానం",
        en: "Right to Information (RTI) Act 2005 — How Citizens Can File a Request",
      },
      summary: {
        te: "ప్రభుత్వ శాఖల నుండి పారదర్శకంగా సమాచారం పొందడానికి RTI చట్టం పౌరులకు కల్పించిన హక్కు వివరాలు.",
        en: "A practical citizen overview of seeking public information from government authorities under the RTI Act, 2005.",
      },
      content: {
        te: "<p>సమాచార హక్కు చట్టం, 2005 ప్రకారం భారత పౌరులు ప్రభుత్వ కార్యాలయాల పనితీరు, రికార్డులు మరియు ప్రజా నిధుల వివరాలను కోరవచ్చు.</p><p>సంబంధిత ప్రజా సమాచార అధికారి (PIO) కి సాధారణ కాగితంపై లేదా ఆన్‌లైన్ పోర్టల్ ద్వారా దరఖాస్తు సమర్పించవచ్చు. సాధారణంగా 30 రోజుల్లో సమాధానం అందించాలి.</p>",
        en: "<p>Under the Right to Information Act, 2005, Indian citizens can request records and official information held by public authorities from the designated Public Information Officer (PIO), generally receiving a response within 30 days.</p>",
      },
      featuredImage: { url: "/images/samples/constitution-desk.png" },
      applicableLaws: ["Right to Information Act, 2005"],
      sourceCitations: ["RTI Act, 2005 (Official Gazette of India)"],
      authorName: { te: "TRUE1NEWS లీగల్ ఎడ్యుకేషన్ డెస్క్", en: "TRUE1NEWS Legal Education Desk" },
      reviewerName: { te: "న్యాయ సమీక్ష విభాగం", en: "TRUE1NEWS Legal Review Panel" },
      status: "published",
      lastVerifiedDate: now,
      publishedAt: now,
      createdBy: editorUser._id,
      reviewer: editorUser._id,
      approvedBy: editorUser._id,
      isDeleted: false,
    },
    {
      slug: "fundamental-rights-citizens-overview-part-3",
      topicSlug: "fundamental-rights",
      title: {
        te: "పౌరుల ప్రాథమిక హక్కులు (ఆర్టికల్స్ 12–35) — సంక్షిప్త పరిచయం",
        en: "Fundamental Rights of Citizens (Articles 12–35) — Core Overview",
      },
      summary: {
        te: "సమానత్వ హక్కు, స్వాతంత్ర్య హక్కు మరియు రాజ్యాంగ పరిహార హక్కుల (ఆర్టికల్ 32) ప్రాముఖ్యత.",
        en: "Overview of the six categories of Fundamental Rights and constitutional remedies under Articles 32 and 226.",
      },
      content: {
        te: "<p>భారత రాజ్యాంగంలోని భాగం III పౌరులకు ప్రాథమిక హక్కులను హామీ ఇస్తుంది. ఈ హక్కులకు భంగం కలిగితే ఆర్టికల్ 32 ద్వారా సుప్రీంకోర్టును లేదా ఆర్టికల్ 226 ద్వారా హైకోర్టును ఆశ్రయించే హక్కు పౌరులకు ఉంది.</p>",
        en: "<p>Part III of the Constitution guarantees Fundamental Rights enforceable directly through writ petitions before the Supreme Court (Article 32) and High Courts (Article 226).</p>",
      },
      featuredImage: { url: "/images/samples/judiciary-desk.png" },
      youtubeUrl: "https://www.youtube.com/watch?v=M7lc1UVf-VE",
      youtubeVideoId: "M7lc1UVf-VE",
      applicableLaws: ["Constitution of India, Part III (Articles 12–35)"],
      sourceCitations: ["Constitution of India — Part III"],
      authorName: { te: "TRUE1NEWS లీగల్ ఎడ్యుకేషన్ డెస్క్", en: "TRUE1NEWS Legal Education Desk" },
      reviewerName: { te: "న్యాయ సమీక్ష విభాగం", en: "TRUE1NEWS Legal Review Panel" },
      status: "published",
      lastVerifiedDate: now,
      publishedAt: now,
      createdBy: editorUser._id,
      reviewer: editorUser._id,
      approvedBy: editorUser._id,
      isDeleted: false,
    },
  ];

  for (const la of sampleLegal) {
    await LegalArticle.updateOne(
      { slug: la.slug },
      { $setOnInsert: la },
      { upsert: true }
    );
  }

  console.log("Sample content verified/published in true1news:");
  console.log({
    newsCount: await NewsArticle.countDocuments({ isDeleted: false }),
    videoCount: await Video.countDocuments({ isDeleted: false }),
    constitutionCount: await ConstitutionArticle.countDocuments({ isDeleted: false }),
    legalCount: await LegalArticle.countDocuments({ isDeleted: false }),
  });

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
