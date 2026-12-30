import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://yorukteknoloji.org";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/galeri`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/duyurular`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const takimSlugs: string[] = ["ida", "ika", "iha", "roket", "robot"];
  const duyuruSlugs: string[] = [];

  const takimPages: MetadataRoute.Sitemap = takimSlugs.map((slug) => ({
    url: `${SITE_URL}/takimlar/${encodeURIComponent(slug)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const duyuruPages: MetadataRoute.Sitemap = duyuruSlugs.map((slug) => ({
    url: `${SITE_URL}/duyurular/${encodeURIComponent(slug)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticPages, ...takimPages, ...duyuruPages];
}