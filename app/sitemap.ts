import type { MetadataRoute } from "next";
import { edition } from "./edition";
import { absoluteUrl } from "./site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-03T12:00:00.000Z");
  const projectPages = edition.projects.map((project) => ({
    url: absoluteUrl(`/projects/${project.id}`),
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...projectPages,
  ];
}
