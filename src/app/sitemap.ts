// TODO: add per-component routes at /components/[id] then include them here for deep SEO
import type { MetadataRoute } from "next";
import { getChangelogLastModified } from "@/lib/changelog-last-modified";

const BASE_URL = "https://thegridcn.com";

const TEMPLATE_SLUGS = ["dashboard", "landing", "blog", "login", "analytics"];

export default function sitemap(): MetadataRoute.Sitemap {
  const changelogLastModified = getChangelogLastModified();
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      changeFrequency: "weekly",
      priority: 1,
      url: BASE_URL,
    },
    {
      changeFrequency: "weekly",
      priority: 0.9,
      url: `${BASE_URL}/components`,
    },
    {
      changeFrequency: "monthly",
      priority: 0.7,
      url: `${BASE_URL}/sounds`,
    },
    {
      changeFrequency: "monthly",
      priority: 0.7,
      url: `${BASE_URL}/effects`,
    },
    {
      changeFrequency: "monthly",
      priority: 0.8,
      url: `${BASE_URL}/templates`,
    },
    {
      changeFrequency: "monthly",
      priority: 0.6,
      url: `${BASE_URL}/game`,
    },
    {
      changeFrequency: "monthly",
      priority: 0.8,
      url: `${BASE_URL}/docs/install`,
    },
    {
      changeFrequency: "monthly",
      priority: 0.7,
      url: `${BASE_URL}/docs/shadcn-grid`,
    },
    {
      changeFrequency: "monthly",
      priority: 0.7,
      url: `${BASE_URL}/docs/api`,
    },
    {
      changeFrequency: "monthly",
      priority: 0.7,
      url: `${BASE_URL}/tokens`,
    },
    {
      changeFrequency: "weekly",
      priority: 0.6,
      url: `${BASE_URL}/changelog`,
      ...(changelogLastModified ? { lastModified: changelogLastModified } : {}),
    },
    {
      changeFrequency: "monthly",
      priority: 0.5,
      url: `${BASE_URL}/contributing`,
    },
  ];

  const templateRoutes: MetadataRoute.Sitemap = TEMPLATE_SLUGS.map((slug) => ({
    changeFrequency: "monthly",
    priority: 0.6,
    url: `${BASE_URL}/templates/${slug}`,
  }));

  return [...staticRoutes, ...templateRoutes];
}
