import type { MetadataRoute } from "next";

export const dynamic = "force-static";
import { siteConfig } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: "/app" }], sitemap: `${siteConfig.url}/sitemap.xml` };
}
