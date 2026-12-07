import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookOpen,
  Clock,
  FileCheck2,
  FileEdit,
  Newspaper,
  Scale,
  Video,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { NewsArticle } from "@/models/NewsArticle";
import { Video as VideoModel } from "@/models/Video";
import { ConstitutionArticle } from "@/models/ConstitutionArticle";
import { LegalArticle } from "@/models/LegalArticle";
import { ContentReview } from "@/models/ContentReview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const db = await safeConnectDB();
  if (!db.connected) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        Database unavailable: {db.error}
      </div>
    );
  }

  const [
    totalNews,
    publishedNews,
    draftNews,
    scheduledNews,
    totalVideos,
    constitutionArticles,
    legalArticles,
    pendingReviews,
    recentReviews,
  ] = await Promise.all([
    NewsArticle.countDocuments({ isDeleted: false }),
    NewsArticle.countDocuments({ status: "published", isDeleted: false }),
    NewsArticle.countDocuments({ status: "draft", isDeleted: false }),
    NewsArticle.countDocuments({ status: "scheduled", isDeleted: false }),
    VideoModel.countDocuments({ isDeleted: false }),
    ConstitutionArticle.countDocuments({ isDeleted: false }),
    LegalArticle.countDocuments({ isDeleted: false }),
    ContentReview.countDocuments({ status: "pending" }),
    ContentReview.find({ status: "pending" })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const metrics = [
    { label: "Total News Articles", value: totalNews, icon: Newspaper, href: "/admin/news" },
    { label: "Published News", value: publishedNews, icon: FileCheck2, href: "/admin/news" },
    { label: "Draft News", value: draftNews, icon: FileEdit, href: "/admin/news" },
    { label: "Scheduled News", value: scheduledNews, icon: Clock, href: "/admin/news" },
    { label: "Total Videos", value: totalVideos, icon: Video, href: "/admin/videos" },
    { label: "Constitution Articles", value: constitutionArticles, icon: BookOpen, href: "/admin/constitution" },
    { label: "Legal Awareness Articles", value: legalArticles, icon: Scale, href: "/admin/legal" },
    { label: "Pending Reviews", value: pendingReviews, icon: FileEdit, href: "/admin/constitution" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0f2544]">
          Dashboard Overview
        </h2>
        <p className="text-sm text-slate-600">
          Live database statistics from MongoDB (`true1news`)
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Link key={m.label} href={m.href}>
              <Card className="transition hover:border-[#0f2544]">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {m.label}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-[#0f2544]" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-black text-[#0f2544]">
                    {m.value}
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Editorial & Legal Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          {recentReviews.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {recentReviews.map((rev) => (
                <div
                  key={rev._id.toString()}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <span className="mr-2 rounded bg-amber-100 px-2 py-0.5 text-xs font-bold uppercase text-amber-900">
                      {rev.entityType}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {rev.entityTitle}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">Pending review</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No items currently awaiting review.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
