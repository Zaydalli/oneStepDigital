export const socialMarketingRoutes = {
  en: "/social-media-marketing",
  so: "/so/social-media-marketing",
} as const;

export function socialMarketingLanguage(pathname: string | null): "en" | "so" | null {
  if (pathname === socialMarketingRoutes.en) return "en";
  if (pathname === socialMarketingRoutes.so) return "so";
  return null;
}
