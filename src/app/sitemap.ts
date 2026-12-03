import type { MetadataRoute } from "next";

export const dynamic = "force-static";
import { siteConfig } from "@/lib/config";
import { DOCS, LEGAL } from "@/lib/content/docs";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${siteConfig.url}${p}`;
  return [u("/"), u("/docs"), ...DOCS.map((d) => u(`/docs/${d.slug}`)), ...Object.keys(LEGAL).map((k) => u(`/legal/${k}`))].map((url) => ({ url }));
}
