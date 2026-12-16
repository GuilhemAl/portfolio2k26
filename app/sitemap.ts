import type { MetadataRoute } from "next";
import { projects, projectHref } from "@/lib/projects";
import { origin, sections } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ["/", "/en"],
    ...Object.keys(sections).map((s) => ["/" + s, "/en/" + s]),
    ...projects.map((p) => [
      projectHref("fr", p.slug),
      projectHref("en", p.slug),
    ]),
  ];
  return paths.flatMap(([fr, en]) =>
    [fr, en].map((p) => ({
      url: origin + p,
      alternates: { languages: { fr: origin + fr, en: origin + en } },
    })),
  );
}
