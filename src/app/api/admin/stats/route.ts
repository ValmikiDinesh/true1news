import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { NewsArticle } from "@/models/NewsArticle";
import { Video } from "@/models/Video";
import { ConstitutionArticle } from "@/models/ConstitutionArticle";
import { LegalArticle } from "@/models/LegalArticle";
import { ContentReview } from "@/models/ContentReview";

export async function GET() {
  const auth = await requireApiAuth("dashboard:view");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const [
    totalNews,
    publishedNews,
    draftNews,
    scheduledNews,
    reviewNews,
    totalVideos,
    constitutionArticles,
    legalArticles,
    pendingReviews,
  ] = await Promise.all([
    NewsArticle.countDocuments({ isDeleted: false }),
    NewsArticle.countDocuments({ status: "published", isDeleted: false }),
    NewsArticle.countDocuments({ status: "draft", isDeleted: false }),
    NewsArticle.countDocuments({ status: "scheduled", isDeleted: false }),
    NewsArticle.countDocuments({ status: "review", isDeleted: false }),
    Video.countDocuments({ isDeleted: false }),
    ConstitutionArticle.countDocuments({ isDeleted: false }),
    LegalArticle.countDocuments({ isDeleted: false }),
    ContentReview.countDocuments({ status: "pending" }),
  ]);

  return NextResponse.json({
    totalNews,
    publishedNews,
    draftNews,
    scheduledNews,
    reviewNews,
    totalVideos,
    constitutionArticles,
    legalArticles,
    pendingReviews,
  });
}
