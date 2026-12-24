import type { MetadataRoute } from "next";
import { projects, siteUrl } from "@/lib/portfolio";
import { socialMarketingRoutes } from "@/lib/social-marketing-routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const policyPaths = ["privacy-policy", "terms-of-service", "refund-policy", "cookie-policy"];
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/work`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/about`, priority: 0.7 },
    { url: `${siteUrl}/solutions`, priority: 0.8 },
    ...Object.values(socialMarketingRoutes).map(path => ({ url: `${siteUrl}${path}`, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...projects.map(project => ({
      url: `${siteUrl}/work/${project.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...policyPaths.map(path => ({
      url: `${siteUrl}/${path}`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}
