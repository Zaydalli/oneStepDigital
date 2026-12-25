import type { Metadata } from "next";
import { siteUrl } from "@/lib/portfolio";
import { socialMarketingRoutes } from "@/lib/social-marketing-routes";

export type MarketingLanguage = "en" | "so";

export const marketing = {
  en: {
    title: "Social Media Marketing in Mogadishu, Somalia | OneStep Digital",
    description: "OneStep Digital helps Somali businesses manage Facebook, Instagram and TikTok with content planning, posters, filmed and AI videos, paid ads and reporting.",
    heading: "Social Media Marketing in Mogadishu",
    hero: ["Be seen.", "Be remembered.", "Grow your brand."],
    intro: "Social media that looks great, speaks to your audience and helps your business grow.",
    cta: "Start your project",
    work: "See our work",
    pricing: "View packages",
    visualLabel: "MADE BY ONESTEP",
    visualDesc: "Past campaigns · Offers may have changed",
    visualTag: "Content that connects",
    reelLabel: "See Deegan's video project",
    clients: "Selected client work",
    regions: "Somalia + Tanzania",
    servicesLabel: "WHAT WE DO",
    servicesTitle: "Everything your brand needs online.",
    servicesIntro: "One creative team. From planning to publishing.",
    services: [
      ["Social media management", "Strategy, scheduling and consistent posting."],
      ["Design & video production", "Brand posters, reels and AI creative."],
      ["Paid advertising", "Targeted campaigns on the right platforms."],
      ["Analytics & reporting", "Clear monthly reports. No guesswork."],
    ],
    processTitle: "How we work",
    process: [
      ["01", "Plan", "Understand your goals and audience."],
      ["02", "Create", "Produce and approve your content."],
      ["03", "Grow", "Publish, measure and improve."],
    ],
    closing: "Ready to make your brand stand out?",
    closingText: "Let's find the right monthly plan for your business.",
  },
  so: {
    title: "Suuqgeynta Baraha Bulshada ee Muqdisho, Soomaaliya | OneStep Digital",
    description: "OneStep Digital waxay ganacsiyada Soomaaliyeed ka caawisaa maamulka Facebook, Instagram iyo TikTok, diyaarinta boorar, muuqaallo, xayeysiis iyo warbixin.",
    heading: "Suuqgeynta Baraha Bulshada ee Muqdisho",
    hero: ["Muuqo.", "Xusuus reeb.", "Kobci ganacsigaaga."],
    intro: "Suuqgeyn qurux badan oo macaamiishaada la xiriirta, ganacsigaagana kobcisa.",
    cta: "Bilow mashruucaaga",
    work: "Eeg shaqadeenna",
    pricing: "Eeg xirmooyinka",
    visualLabel: "WAXAA SAMEEYEY ONESTEP",
    visualDesc: "Ololeyaal hore · Dalabyadu way isbeddeli karaan",
    visualTag: "Nuxur soo jiidasho leh",
    reelLabel: "Eeg muuqaalka Deegan",
    clients: "Qaar ka mid ah macaamiisheena",
    regions: "Soomaaliya + Tanzania",
    servicesLabel: "ADEEGYADEENNA",
    servicesTitle: "Wax kasta oo ganacsigaagu u baahan yahay.",
    servicesIntro: "Hal koox oo ka shaqaysa qorshaynta ilaa daabacaadda.",
    services: [
      ["Maamulka baraha bulshada", "Qorshe, jadwal iyo daabacaad joogto ah."],
      ["Naqshadaynta iyo muuqaallada", "Boorar, muuqaallo gaagaaban iyo AI."],
      ["Xayeysiis lacag leh", "Ololeyaal lagu beegsanayo macaamiishaada."],
      ["Falanqayn iyo warbixin", "Warbixin bille ah oo cad oo xog ku salaysan."],
    ],
    processTitle: "Habka shaqadeenna",
    process: [
      ["01", "Qorshee", "Faham hadafkaaga iyo macaamiishaada."],
      ["02", "Diyaari", "Samee nuxurka oo ansixi."],
      ["03", "Kobci", "Daabac, cabbir oo hagaaji."],
    ],
    closing: "Diyaar ma u tahay in ganacsigaagu soo muuqdo?",
    closingText: "Aan kuu helno xirmo bille ah oo ku habboon ganacsigaaga.",
  },
};

export function marketingMetadata(lang: MarketingLanguage): Metadata {
  const { title, description } = marketing[lang];
  const url = `${siteUrl}${socialMarketingRoutes[lang]}`;
  return {
    title, description,
    alternates: {
      canonical: url,
      languages: { en: `${siteUrl}${socialMarketingRoutes.en}`, so: `${siteUrl}${socialMarketingRoutes.so}`, "x-default": `${siteUrl}${socialMarketingRoutes.en}` },
    },
    openGraph: { title, description, url, siteName: "OneStep Digital", type: "website", locale: lang === "so" ? "so_SO" : "en_US", images: ["/media/work/onestep-contact-poster.jpg"] },
    twitter: { card: "summary_large_image", title, description, images: ["/media/work/onestep-contact-poster.jpg"] },
  };
}
