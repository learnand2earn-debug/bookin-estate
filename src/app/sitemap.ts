import type { MetadataRoute } from "next";
import { readStore } from "@/lib/db";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const store = readStore();

  const staticRoutes = [
    "",
    "/properties",
    "/booking",
    "/experiences",
    "/gallery",
    "/about",
    "/contact",
    "/policies",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const propertyRoutes = store.properties
    .filter((p) => p.isPublished)
    .map((p) => ({
      url: `${baseUrl}/properties/${p.slug}`,
      lastModified: new Date(p.createdAt),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    }));

  return [...staticRoutes, ...propertyRoutes];
}
