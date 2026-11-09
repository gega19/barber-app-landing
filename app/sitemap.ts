import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/download",
    "/privacy-policy",
    "/terms-of-service",
    "/delete-account",
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
