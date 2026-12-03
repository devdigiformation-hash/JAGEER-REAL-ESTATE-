import type { MetadataRoute } from "next";
import { queryPublicProperties } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://jageer-real-estate.vercel.app";

  const staticRoutes = [
    "",
    "/properties",
    "/buy",
    "/rent",
    "/commercial",
    "/plots",
    "/sell-with-us",
    "/book-visit",
    "/about",
    "/agents",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
    "/cookies",
    "/accessibility",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  try {
    const props = await queryPublicProperties({ page: 1, pageSize: 24 });
    const propRoutes = props.items.map((p) => ({
      url: `${baseUrl}/property/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
    return [...staticRoutes, ...propRoutes];
  } catch {
    return staticRoutes;
  }
}
