import type { MetadataRoute } from "next";
import { Repository } from "@/lib/repositories/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/seasons`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/occasions`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/track-order`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${baseUrl}/policies/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/policies/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/policies/return-refund`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/policies/delivery-policy`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/policies/food-safety`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = (await Repository.getCategories()).map(
    (cat) => ({
      url: `${baseUrl}/category/${cat.slug}`,
      lastModified: new Date(cat.updated_at),
      changeFrequency: "weekly",
      priority: 0.85,
    })
  );

  const collectionRoutes: MetadataRoute.Sitemap =
    (await Repository.getSeasonalCollections()).map((col) => ({
      url: `${baseUrl}/collections/${col.slug}`,
      lastModified: new Date(col.updated_at),
      changeFrequency: "weekly",
      priority: 0.85,
    }));

  const productRoutes: MetadataRoute.Sitemap = (await Repository.queryProducts({
    pageSize: 500,
  })).items.map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: new Date(p.updated_at),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...collectionRoutes,
    ...productRoutes,
  ];
}
