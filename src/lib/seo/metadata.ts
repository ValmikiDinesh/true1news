import type { Metadata } from "next";
import type { Locale } from "@/types";

export function getAppUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
}

export function buildPageMetadata(params: {
  title: string;
  description: string;
  path: string;
  image?: string;
  locale?: Locale;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}): Metadata {
  const baseUrl = getAppUrl();
  const canonical = `${baseUrl}${params.path.startsWith("/") ? params.path : `/${params.path}`}`;
  const defaultLogoUrl = `${baseUrl}/images/true1news-logo.jpg`;
  const ogImages = [{ url: params.image || defaultLogoUrl }];

  return {
    title: params.path === "/" ? { absolute: params.title } : params.title,
    description: params.description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: params.title,
      description: params.description,
      url: canonical,
      siteName: "TRUE1NEWS",
      locale: params.locale === "en" ? "en_IN" : "te_IN",
      type: params.type || "website",
      images: ogImages,
      ...(params.type === "article" && params.publishedTime
        ? {
            publishedTime: params.publishedTime,
            modifiedTime: params.modifiedTime || params.publishedTime,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [params.image || defaultLogoUrl],
    },
  };
}

export function buildOrganizationJsonLd() {
  const baseUrl = getAppUrl();
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: "TRUE1NEWS",
    alternateName: "నిజం కోసం, న్యాయం కోసం",
    url: baseUrl,
    logo: `${baseUrl}/images/true1news-logo.jpg`,
    slogan: "News. Truth. Justice.",
    publishingPrinciples: `${baseUrl}/editorial-policy`,
    correctionsPolicy: `${baseUrl}/corrections-policy`,
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  const baseUrl = getAppUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path}`,
    })),
  };
}

export function buildNewsArticleJsonLd(params: {
  headline: string;
  description: string;
  path: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  inLanguage: Locale;
}) {
  const baseUrl = getAppUrl();
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: params.headline,
    description: params.description,
    mainEntityOfPage: `${baseUrl}${params.path}`,
    ...(params.image ? { image: [params.image] } : {}),
    ...(params.datePublished ? { datePublished: params.datePublished } : {}),
    ...(params.dateModified ? { dateModified: params.dateModified } : {}),
    inLanguage: params.inLanguage === "te" ? "te-IN" : "en-IN",
    author: {
      "@type": "Person",
      name: params.authorName || "TRUE1NEWS Editorial Desk",
    },
    publisher: {
      "@type": "NewsMediaOrganization",
      name: "TRUE1NEWS",
      url: baseUrl,
    },
  };
}

export function buildVideoObjectJsonLd(params: {
  name: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string;
  embedUrl: string;
  contentUrl: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: params.name,
    description: params.description || params.name,
    thumbnailUrl: params.thumbnailUrl,
    uploadDate: params.uploadDate,
    embedUrl: params.embedUrl,
    contentUrl: params.contentUrl,
  };
}
