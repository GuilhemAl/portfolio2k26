import type { MetadataRoute } from "next";
import { origin } from "@/lib/site";

// Everything is open, to search engines and to AI assistants' crawlers alike:
// they have to read the portfolio to describe Guilhem correctly.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: origin + "/sitemap.xml",
  };
}
