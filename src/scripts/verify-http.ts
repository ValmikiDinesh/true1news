import assert from "node:assert/strict";
import mongoose from "mongoose";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3099";

function extractCookie(res: Response): string {
  const raw = res.headers.get("set-cookie");
  if (!raw) return "";
  return raw.split(";")[0] || "";
}

async function run() {
  console.log(`Running E2E HTTP verification against ${BASE_URL}...`);

  // 1. Health & Public pages
  const healthRes = await fetch(`${BASE_URL}/api/health`);
  assert.equal(healthRes.status, 200);
  const health = (await healthRes.json()) as { status: string; database: { connected: boolean } };
  assert.equal(health.database.connected, true);

  const publicPaths = [
    "/",
    "/news",
    "/news/andhra-pradesh",
    "/news/telangana",
    "/news/national",
    "/news/international",
    "/news/politics",
    "/news/judiciary",
    "/news/education",
    "/news/business",
    "/news/technology",
    "/news/entertainment",
    "/news/sports",
    "/videos",
    "/constitution",
    "/constitution/preamble",
    "/constitution/parts",
    "/constitution/schedules",
    "/constitution/amendments",
    "/constitution/judgments",
    "/legal-awareness",
    "/legal-awareness/fundamental-rights",
    "/about",
    "/contact",
    "/editorial-policy",
    "/privacy-policy",
    "/terms",
    "/disclaimer",
    "/corrections-policy",
    "/sitemap.xml",
    "/robots.txt",
  ];

  for (const p of publicPaths) {
    const res = await fetch(`${BASE_URL}${p}`);
    assert.equal(res.status, 200, `Expected 200 for ${p}, got ${res.status}`);
  }
  console.log(`PASS: All ${publicPaths.length} public & SEO routes returned HTTP 200`);

  // 2. Unauthenticated Admin security checks
  const adminPageRes = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
  assert.ok(
    adminPageRes.status === 307 || adminPageRes.status === 302,
    `Expected /admin redirect when unauthenticated, got ${adminPageRes.status}`
  );
  const unauthApiRes = await fetch(`${BASE_URL}/api/admin/stats`);
  assert.equal(unauthApiRes.status, 401);
  console.log("PASS: Unauthenticated /admin and /api/admin/stats properly blocked");

  // 3. Initial Super Admin setup
  const setupRes = await fetch(`${BASE_URL}/api/auth/setup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Advocate Admin",
      email: "admin@true1news.in",
      password: "E2EPassword#2026",
    }),
  });
  if (setupRes.status !== 201) {
    console.error("Setup response:", setupRes.status, await setupRes.text());
  }
  assert.equal(setupRes.status, 201);
  const adminCookie = extractCookie(setupRes);
  assert.ok(adminCookie.includes("true1news_session="));

  // Subsequent setup attempt must be forbidden
  const secondSetup = await fetch(`${BASE_URL}/api/auth/setup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Attacker",
      email: "attacker@true1news.e2e",
      password: "E2EPassword#2026",
    }),
  });
  assert.equal(secondSetup.status, 403);
  console.log("PASS: Initial Super Admin setup & lock verified");

  // 4. Create Journalist & verify server-side RBAC forbids publishing
  const createJournoRes = await fetch(`${BASE_URL}/api/admin/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      name: "Reporter E2E",
      email: "journalist@true1news.in",
      password: "JournoPass#2026",
      roleSlug: "journalist",
    }),
  });
  assert.equal(createJournoRes.status, 201);

  const loginJournoRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "journalist@true1news.in",
      password: "JournoPass#2026",
    }),
  });
  assert.equal(loginJournoRes.status, 200);
  const journoCookie = extractCookie(loginJournoRes);

  const forbiddenPublish = await fetch(`${BASE_URL}/api/admin/news`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: journoCookie },
    body: JSON.stringify({
      title: { te: "అనధికార ప్రచురణ", en: "Unauthorized Publish" },
      content: { te: "<p>టెస్ట్</p>", en: "<p>Test</p>" },
      categorySlug: "national",
      status: "published",
    }),
  });
  assert.equal(forbiddenPublish.status, 403);
  console.log("PASS: Server-side RBAC blocked Journalist from direct publishing");

  // 5. Upload image via /api/admin/media, publish news with uploaded photo, verify runtime serving
  const png1x1 = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64"
  );
  const uploadForm = new FormData();
  uploadForm.append("file", new Blob([png1x1], { type: "image/png" }), "test-upload.png");
  const uploadRes = await fetch(`${BASE_URL}/api/admin/media`, {
    method: "POST",
    headers: { Cookie: adminCookie },
    body: uploadForm,
  });
  assert.equal(uploadRes.status, 201);
  const uploadJson = (await uploadRes.json()) as { item: { url: string } };
  assert.ok(uploadJson.item.url.startsWith("/api/media/file/"));

  const imgFetch = await fetch(`${BASE_URL}${uploadJson.item.url}`);
  assert.equal(imgFetch.status, 200);
  const legacyRewritePath = uploadJson.item.url.replace("/api/media/file/", "/uploads/");
  const legacyFetch = await fetch(`${BASE_URL}${legacyRewritePath}`);
  assert.equal(legacyFetch.status, 200);

  // Clean up test uploaded file
  const fs = await import("node:fs/promises");
  const pathMod = await import("node:path");
  const uploadedName = uploadJson.item.url.split("/").pop() || "";
  if (uploadedName) {
    await fs.unlink(pathMod.join(process.cwd(), "public", "uploads", uploadedName)).catch(() => {});
  }

  // News draft -> publish -> public SSR article verification
  const createNewsRes = await fetch(`${BASE_URL}/api/admin/news`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      title: {
        te: "హైకోర్టు న్యాయ సేవల అథారిటీ ప్రకటన",
        en: "High Court Legal Services Authority Notice",
      },
      summary: { te: "పౌరులకు ఉచిత న్యాయ సహాయం", en: "Free legal aid update" },
      content: { te: "<p>పూర్తి వివరాలు.</p>", en: "<p>Full details.</p>" },
      featuredImage: { url: uploadJson.item.url },
      categorySlug: "judiciary",
      status: "published",
    }),
  });
  assert.equal(createNewsRes.status, 201);
  const newsJson = (await createNewsRes.json()) as { item: { slug: string } };
  const articlePage = await fetch(`${BASE_URL}/article/${newsJson.item.slug}`);
  assert.equal(articlePage.status, 200);
  const articleHtml = await articlePage.text();
  assert.ok(articleHtml.includes("application/ld+json"));
  assert.ok(articleHtml.includes(uploadJson.item.url));
  console.log("PASS: Uploaded image runtime serving, news publish & SSR article page verified");

  // 6. YouTube video add & SSR embed check
  const createVidRes = await fetch(`${BASE_URL}/api/admin/videos`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      youtubeUrl: "https://youtu.be/dQw4w9WgXcQ",
      title: { te: "న్యాయ విద్య వీడియో", en: "Legal Education Video" },
      categorySlug: "legal-explainers",
      isPublished: true,
    }),
  });
  assert.equal(createVidRes.status, 201);
  const vidJson = (await createVidRes.json()) as { item: { slug: string } };
  const vidPage = await fetch(`${BASE_URL}/videos/${vidJson.item.slug}`);
  assert.equal(vidPage.status, 200);
  const vidHtml = await vidPage.text();
  assert.ok(vidHtml.includes("youtube-nocookie.com/embed/dQw4w9WgXcQ"));
  console.log("PASS: YouTube embed verified");

  // 7. Constitution review gate & public page
  const directConstPub = await fetch(`${BASE_URL}/api/admin/constitution`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      articleNumber: "21",
      partNumber: "III",
      title: { te: "జీవించే హక్కు", en: "Protection of life and personal liberty" },
      status: "published",
    }),
  });
  assert.equal(directConstPub.status, 400);

  const draftConst = await fetch(`${BASE_URL}/api/admin/constitution`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      articleNumber: "21",
      partNumber: "III",
      title: { te: "జీవించే హక్కు", en: "Protection of life and personal liberty" },
      simpleExplanation: {
        te: "చట్టపరమైన ప్రక్రియ ద్వారా తప్ప ఎవరి ప్రాణాన్ని హరించరాదు.",
        en: "No person shall be deprived of life or personal liberty except according to procedure established by law.",
      },
      status: "review",
    }),
  });
  assert.equal(draftConst.status, 201);
  const constJson = (await draftConst.json()) as { item: { _id: string; slug: string } };

  const pubConst = await fetch(`${BASE_URL}/api/admin/constitution/${constJson.item._id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ status: "published" }),
  });
  assert.equal(pubConst.status, 200);

  const constPage = await fetch(`${BASE_URL}/constitution/articles/${constJson.item.slug}`);
  assert.equal(constPage.status, 200);
  console.log("PASS: Constitution legal review gate & SSR article page verified");

  // 8. Legal Awareness & Bilingual Search & Locale switch
  const legalRes = await fetch(`${BASE_URL}/api/admin/legal`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      topicSlug: "rti",
      title: { te: "సమాచార హక్కు (RTI) మార్గదర్శి", en: "RTI Citizen Guide" },
      content: { te: "<p>RTI వివరాలు.</p>", en: "<p>RTI steps.</p>" },
      status: "published",
    }),
  });
  assert.equal(legalRes.status, 201);
  const legalJson = (await legalRes.json()) as { item: { slug: string } };
  const legalPage = await fetch(`${BASE_URL}/legal-awareness/article/${legalJson.item.slug}`);
  assert.equal(legalPage.status, 200);
  const legalHtml = await legalPage.text();
  assert.ok(legalHtml.includes("వ్యక్తిగత న్యాయ సలహాకు ప్రత్యామ్నాయం కాదు"));

  const searchTe = await fetch(
    `${BASE_URL}/api/public/search?q=${encodeURIComponent("హైకోర్టు")}`
  );
  const searchTeJson = (await searchTe.json()) as { news: unknown[] };
  assert.ok(searchTeJson.news.length >= 1);

  const searchEn = await fetch(`${BASE_URL}/api/public/search?q=Constitution`);
  assert.equal(searchEn.status, 200);

  const localeEnRes = await fetch(`${BASE_URL}/api/locale`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ locale: "en" }),
  });
  assert.equal(localeEnRes.status, 200);
  console.log("PASS: Legal Awareness disclaimer, bilingual search, and locale switching verified");

  // Clean up isolated E2E DB
  await mongoose.connect(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/true1news_e2e",
    { dbName: "true1news_e2e" }
  );
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  console.log("ALL E2E HTTP VERIFICATION CHECKS PASSED!");
}

run().catch((err) => {
  console.error("E2E verification failed:", err);
  process.exit(1);
});
