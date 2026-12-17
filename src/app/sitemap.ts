import type { MetadataRoute } from "next";
import { getCategories, getExams, getSubjects } from "@/lib/data";
import { site } from "@/lib/site";

export const dynamic = "force-static";

/** Every page of the site, for search engines. Written to /sitemap.xml at build time. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/exams/",
    "/subjects/",
    "/videos/",
    "/sample-papers/",
    "/downloads/",
    "/contribute/",
    "/about/",
    ...getCategories().map((c) => `/category/${c.slug}/`),
    ...getExams().flatMap((e) => [`/exams/${e.slug}/`, `/exams/${e.slug}/sample-paper/`]),
    ...getSubjects().map((s) => `/subjects/${s.slug}/`),
  ];
  return paths.map((p) => ({ url: site.url + p }));
}
