import assert from "node:assert/strict";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { ensureSystemTaxonomy } from "@/lib/db/bootstrap";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSessionToken, verifySessionToken } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { parseYouTubeUrl } from "@/lib/integrations/youtube";
import { validateImageUpload } from "@/lib/integrations/cloudinary";
import { sanitizeRichText, isSafeHttpUrl } from "@/lib/security/sanitize";
import { buildNewsArticleJsonLd, buildVideoObjectJsonLd } from "@/lib/seo/metadata";
import { pickLocalized } from "@/lib/i18n/dictionaries";
import { slugify } from "@/lib/utils";
import {
  User,
  Role,
  NewsCategory,
  NewsArticle,
  ArticleRevision,
  VideoCategory,
  Video,
  ConstitutionPart,
  ConstitutionSchedule,
  ConstitutionArticle,
  ConstitutionArticleVersion,
  ConstitutionalAmendment,
  CourtJudgment,
  LegalArticle,
  AuditLog,
} from "@/models";
import { LEGAL_AWARENESS_DISCLAIMER_TE } from "@/types";

async function run() {
  const results: Array<{ name: string; status: "PASS" | "FAIL"; detail?: string }> = [];

  async function test(name: string, fn: () => Promise<void> | void) {
    try {
      await fn();
      results.push({ name, status: "PASS" });
      console.log(`PASS: ${name}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      results.push({ name, status: "FAIL", detail: msg });
      console.error(`FAIL: ${name} -> ${msg}`);
    }
  }

  // Use isolated test database so production/dev true1news DB is never polluted with test records
  process.env.MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/true1news_test";
  process.env.MONGODB_DB_NAME = "true1news_test";
  process.env.AUTH_SECRET = process.env.AUTH_SECRET || "test-secret-key-at-least-32-chars-long";

  await test("1. MongoDB connectivity & taxonomy bootstrap", async () => {
    const conn = await connectDB();
    assert.ok(conn, "Expected Mongoose connection");
    await mongoose.connection.dropDatabase();
    await ensureSystemTaxonomy();

    const [roleCount, catCount, vCatCount, partCount, scheduleCount] =
      await Promise.all([
        Role.countDocuments(),
        NewsCategory.countDocuments(),
        VideoCategory.countDocuments(),
        ConstitutionPart.countDocuments(),
        ConstitutionSchedule.countDocuments(),
      ]);

    assert.equal(roleCount, 6);
    assert.equal(catCount, 11);
    assert.equal(vCatCount, 4);
    assert.equal(partCount, 26);
    assert.equal(scheduleCount, 12);
  });

  await test("2. Password hashing & JWT session verification", async () => {
    const hash = await hashPassword("StrongPass#2026");
    assert.notEqual(hash, "StrongPass#2026");
    assert.equal(await verifyPassword("StrongPass#2026", hash), true);
    assert.equal(await verifyPassword("WrongPassword", hash), false);

    const token = await createSessionToken({
      userId: "507f1f77bcf86cd799439011",
      email: "advocate@true1news.in",
      name: "Advocate Test",
      roleSlug: "super_admin",
    });
    const decoded = await verifySessionToken(token);
    assert.ok(decoded);
    assert.equal(decoded.email, "advocate@true1news.in");
    assert.equal(decoded.roleSlug, "super_admin");
  });

  await test("3. RBAC server-side permissions matrix", () => {
    assert.equal(hasPermission("journalist", "news:create"), true);
    assert.equal(hasPermission("journalist", "news:publish"), false);
    assert.equal(hasPermission("journalist", "users:manage"), false);
    assert.equal(hasPermission("editor", "news:publish"), true);
    assert.equal(hasPermission("editor", "constitution:publish"), false);
    assert.equal(hasPermission("legal_reviewer", "constitution:review"), true);
    assert.equal(hasPermission("legal_reviewer", "constitution:publish"), true);
    assert.equal(hasPermission("legal_reviewer", "legal:publish"), true);
    assert.equal(hasPermission("video_manager", "video:manage"), true);
    assert.equal(hasPermission("video_manager", "news:delete"), false);
  });

  await test("4. YouTube URL validation & safe ID extraction", () => {
    const watch = parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    assert.equal(watch.valid, true);
    assert.equal(watch.videoId, "dQw4w9WgXcQ");

    const shortLink = parseYouTubeUrl("https://youtu.be/dQw4w9WgXcQ");
    assert.equal(shortLink.valid, true);
    assert.equal(shortLink.videoId, "dQw4w9WgXcQ");

    const embed = parseYouTubeUrl("https://www.youtube.com/embed/dQw4w9WgXcQ");
    assert.equal(embed.valid, true);
    assert.equal(embed.videoId, "dQw4w9WgXcQ");

    const shorts = parseYouTubeUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ");
    assert.equal(shorts.valid, true);
    assert.equal(shorts.isShort, true);
    assert.equal(shorts.videoId, "dQw4w9WgXcQ");

    const invalidDomain = parseYouTubeUrl("https://evil.example.com/watch?v=dQw4w9WgXcQ");
    assert.equal(invalidDomain.valid, false);

    const invalidId = parseYouTubeUrl("https://youtube.com/watch?v=bad");
    assert.equal(invalidId.valid, false);
  });

  await test("5. News CRUD, Telugu/English bilingual storage, revisions & search", async () => {
    const user = await User.create({
      name: "Editorial Test User",
      email: "editor@true1news.test",
      passwordHash: await hashPassword("Pass123456!"),
      roleSlug: "editor",
    });
    const cat = await NewsCategory.findOne({ slug: "judiciary" });
    assert.ok(cat);

    const created = await NewsArticle.create({
      slug: "supreme-court-constitutional-bench-update",
      title: {
        te: "సుప్రీంకోర్టు రాజ్యాంగ ధర్మాసనం కీలక విచారణ",
        en: "Supreme Court Constitution Bench Key Hearing",
      },
      summary: {
        te: "ప్రాథమిక హక్కులపై విచారణ వివరాలు.",
        en: "Hearing details on fundamental rights.",
      },
      content: {
        te: "<p>న్యూఢిల్లీ: పౌరుల ప్రాథమిక హక్కులపై ధర్మాసనం విచారణ జరిపింది.</p>",
        en: "<p>New Delhi: The Constitution Bench heard arguments on fundamental rights.</p>",
      },
      category: cat._id,
      categorySlug: cat.slug,
      status: "published",
      publishedAt: new Date(),
      createdBy: user._id,
    });

    await ArticleRevision.create({
      articleId: created._id,
      version: 1,
      title: created.title,
      summary: created.summary,
      content: created.content,
      status: created.status,
      editedBy: user._id,
      changeNote: "Initial test creation",
    });

    const teMatch = await NewsArticle.findOne({
      "title.te": /సుప్రీంకోర్టు/,
      status: "published",
    }).lean();
    assert.ok(teMatch);
    assert.equal(pickLocalized(teMatch.title, "te"), created.title.te);
    assert.equal(pickLocalized(teMatch.title, "en"), created.title.en);

    // Telugu slugify preserves vowel signs/combining marks (\p{M})
    const teSlug = slugify("నైట్ కోర్టులు వద్దని న్యాయవాదుల ఆందోళన");
    assert.equal(teSlug.includes("నైట్"), true);
    assert.equal(teSlug.includes("కోర్టులు"), true);
  });

  await test("6. Constitution Article provision statuses, version history & amendments", async () => {
    const reviewer = await User.create({
      name: "Advocate Reviewer",
      email: "reviewer@true1news.test",
      passwordHash: await hashPassword("Pass123456!"),
      roleSlug: "legal_reviewer",
    });

    const art370 = await ConstitutionArticle.create({
      articleNumber: "370",
      sortOrder: 370,
      slug: "article-370",
      partNumber: "XXI",
      title: {
        te: "జమ్మూ కాశ్మీర్ రాష్ట్రానికి తాత్కాలిక నిబంధనలు",
        en: "Temporary provisions with respect to the State of Jammu and Kashmir",
      },
      provisionStatus: "amended",
      historicalNote: {
        te: "2019 ఆగస్టు రాజ్యాంగ ఉత్తర్వు C.O. 272 మరియు C.O. 273 ద్వారా సవరించబడింది.",
        en: "Operative status modified by Constitutional Orders C.O. 272 and C.O. 273 (2019).",
      },
      status: "published",
      reviewedBy: reviewer._id,
      approvedBy: reviewer._id,
      version: 1,
      createdBy: reviewer._id,
    });

    await ConstitutionArticleVersion.create({
      articleId: art370._id,
      articleNumber: "370",
      version: 1,
      title: art370.title,
      provisionStatus: "amended",
      status: "published",
      editedBy: reviewer._id,
      reviewedBy: reviewer._id,
      changeNote: "Verified historical status",
    });

    const amendment = await ConstitutionalAmendment.create({
      amendmentNumber: 86,
      slug: "amendment-86",
      title: {
        te: "86వ రాజ్యాంగ సవరణ చట్టం, 2002",
        en: "The Constitution (Eighty-sixth Amendment) Act, 2002",
      },
      affectedArticles: ["21A", "45", "51A"],
    });

    const judgment = await CourtJudgment.create({
      slug: "kesavananda-bharati-1973",
      caseName: {
        te: "కేశవానంద భారతి vs కేరళ రాష్ట్రం",
        en: "Kesavananda Bharati v. State of Kerala",
      },
      citation: "(1973) 4 SCC 225",
      isLandmark: true,
    });

    assert.equal(art370.provisionStatus, "amended");
    assert.equal(amendment.amendmentNumber, 86);
    assert.equal(judgment.isLandmark, true);
  });

  await test("7. Legal Awareness, Video, AuditLog, XSS & Upload Validation, SEO JSON-LD", async () => {
    const reviewer = await User.findOne({ email: "reviewer@true1news.test" });
    assert.ok(reviewer);

    const legal = await LegalArticle.create({
      slug: "right-to-information-guide",
      topicSlug: "rti",
      title: { te: "సమాచార హక్కు చట్టం (RTI)", en: "Right to Information Act Guide" },
      content: { te: "<p>RTI దరఖాస్తు విధానం.</p>", en: "<p>How to file an RTI request.</p>" },
      status: "published",
      createdBy: reviewer._id,
      reviewer: reviewer._id,
    });
    assert.ok(legal._id);
    assert.ok(LEGAL_AWARENESS_DISCLAIMER_TE.includes("వ్యక్తిగత న్యాయ సలహాకు ప్రత్యామ్నాయం కాదు"));

    const video = await Video.create({
      slug: "constitution-intro-video",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      youtubeVideoId: "dQw4w9WgXcQ",
      title: { te: "రాజ్యాంగ పరిచయం", en: "Constitution Introduction" },
      categorySlug: "constitution-education",
      thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
      isPublished: true,
    });
    assert.equal(video.youtubeVideoId, "dQw4w9WgXcQ");

    await AuditLog.create({
      actorEmail: reviewer.email,
      actorRole: reviewer.roleSlug,
      action: "test.audit",
      resourceType: "legal_article",
      resourceId: legal._id.toString(),
    });

    // XSS sanitization check
    const cleaned = sanitizeRichText('<p>Safe</p><script>alert(1)</script><a href="javascript:alert(1)">bad</a>');
    assert.equal(cleaned.includes("<script>"), false);
    assert.equal(cleaned.includes("javascript:"), false);
    assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
    assert.equal(isSafeHttpUrl("https://res.cloudinary.com/demo/image/upload/sample.jpg"), true);

    // Image upload validation
    assert.equal(validateImageUpload({ type: "image/webp", size: 1024 }).valid, true);
    assert.equal(validateImageUpload({ type: "application/x-msdownload", size: 1024 }).valid, false);
    assert.equal(validateImageUpload({ type: "image/png", size: 10 * 1024 * 1024 }).valid, false);

    // SEO JSON-LD check
    const newsLd = buildNewsArticleJsonLd({
      headline: "Test Headline",
      description: "Test Summary",
      path: "/article/test",
      inLanguage: "te",
    });
    assert.equal(newsLd["@type"], "NewsArticle");
    assert.equal(newsLd.inLanguage, "te-IN");

    const vidLd = buildVideoObjectJsonLd({
      name: "Test Video",
      description: "Desc",
      thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
      uploadDate: new Date().toISOString(),
      embedUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
      contentUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    });
    assert.equal(vidLd["@type"], "VideoObject");
  });

  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();

  const failed = results.filter((r) => r.status === "FAIL");
  console.log(`\nSummary: ${results.length - failed.length}/${results.length} passed`);
  if (failed.length > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
