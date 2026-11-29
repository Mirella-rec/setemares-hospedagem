import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/auth", "/minhas-reservas"] },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
