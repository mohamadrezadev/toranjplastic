import type { MetadataRoute } from "next";
import { absoluteUrl, siteOrigin } from "@/lib/site";

const DISALLOWED_PATHS = ["/admin", "/auth/", "/account", "/inquiry"];
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "PerplexityBot", "Google-Extended", "ClaudeBot"] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
      ...AI_BOTS.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: DISALLOWED_PATHS,
      })),
    ],
    host: siteOrigin,
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
