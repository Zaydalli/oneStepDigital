import type { Metadata } from "next";
import { siteUrl } from "@/lib/portfolio";
import { socialMarketingRoutes } from "@/lib/social-marketing-routes";

export type MarketingLanguage = "en" | "so";

export const marketing = {
  en: {
    title: "Social Media Marketing in Mogadishu, Somalia | OneStep Digital",
    description: "OneStep Digital helps Somali businesses manage Facebook, Instagram and TikTok with content planning, posters, filmed and AI videos, paid ads and reporting.",
    eyebrow: "Social media & creative production",
    heading: "Social Media Marketing in Mogadishu",
    intro: "Make your business easier to discover, trust and contact. OneStep Digital plans, creates and manages content for Somali businesses, from the first idea to the monthly report.",
    cta: "Discuss your marketing",
    pricing: "View monthly packages",
    proofLabel: "OUR APPROACH",
    proof: ["Plan content around your business", "Create posters and short videos", "Manage Facebook, Instagram and TikTok", "Measure performance and improve"],
    servicesTitle: "What we do",
    services: [
      ["Content strategy", "A monthly plan built around your products, audience and business goals."],
      ["Posters & short videos", "Original branded designs, filmed content and AI-assisted product videos."],
      ["Social media management", "Planned posting and account management on the platforms agreed for your business."],
      ["Paid ads & reporting", "Campaign setup, creative testing and reports on verified results. Ad spend is separate from service fees."],
    ],
    processTitle: "From idea to publication",
    process: [
      ["01", "Understand", "Agree on goals, platforms and deliverables."],
      ["02", "Create & approve", "Prepare content and review it with you before publication."],
      ["03", "Publish & improve", "Manage the agreed campaigns and report what actually happened."],
    ],
    workTitle: "See the work",
    workIntro: "Examples from our existing portfolio. These historical creatives show the type of work we deliver, not sales or conversion claims.",
    cases: [
      { name: "Tigaadsan Diagnostics", type: "Healthcare · Posters & video", image: "/media/work/tigaadsan-diabetes.jpg", alt: "Tigaadsan historical branded medical-product advertisement", href: "/work/tigaadsan-diagnostics" },
      { name: "Binu Khalifa Computers", type: "Retail · Product campaign creative", image: "/media/work/binu-laptop.jpg", alt: "Binu Khalifa historical laptop promotional artwork", href: "/work/binu-khalifa-computers" },
    ],
    caseLink: "View project",
    allWork: "Explore all our work",
    faqTitle: "Questions before we start?",
    faq: [
      ["Which platforms can you manage?", "Facebook, Instagram and TikTok, depending on the package and access agreed with your business."],
      ["Can I approve the content before it is published?", "Yes. We agree on the content and review process, so changes can be addressed before posting."],
      ["Are advertising costs included?", "The campaign budget is agreed separately from our service fee. We confirm the scope and cost before launching ads."],
    ],
    closing: "Let's build a stronger online presence.",
    closingText: "Tell us about your business and what you want to achieve. We’ll recommend the right starting point.",
  },
  so: {
    title: "Suuqgeynta Baraha Bulshada ee Muqdisho, Soomaaliya | OneStep Digital",
    description: "OneStep Digital waxay ganacsiyada Soomaaliyeed ka caawisaa maamulka Facebook, Instagram iyo TikTok, diyaarinta boorar, muuqaallo, xayeysiis iyo warbixin.",
    eyebrow: "Suuqgeynta iyo samaynta muuqaallada",
    heading: "Suuqgeynta Baraha Bulshada ee Muqdisho",
    intro: "Ka dhig ganacsigaaga mid ay macaamiishu si fudud u helaan, ugu kalsoonaadaan, ulana soo xiriiraan. OneStep Digital waxay kuu qorshaysaa, kuu diyaarisaa, kuna maamushaa nuxurka baraha bulshada, ilaa warbixinta bisha.",
    cta: "Nagala hadal suuqgeyntaada",
    pricing: "Eeg xirmooyinka bille ah",
    proofLabel: "QAABKA AAN U SHAQEYNNO",
    proof: ["Qorshaynta nuxurka ganacsigaaga", "Samaynta boorar iyo muuqaallo gaagaaban", "Maamulka Facebook, Instagram iyo TikTok", "Cabbiridda iyo hagaajinta waxqabadka"],
    servicesTitle: "Adeegyadeenna",
    services: [
      ["Qorshaynta nuxurka", "Jadwal bille ah oo ku salaysan badeecadahaaga, macaamiishaada iyo hadafka ganacsigaaga."],
      ["Boorar iyo muuqaallo", "Naqshado u gaar ah ganacsigaaga, muuqaallo la duubay iyo muuqaallo AI lagu kaashaday."],
      ["Maamulka baraha bulshada", "Daabacaad qorshaysan iyo maamulka baraha lagu heshiiyey."],
      ["Xayeysiis iyo warbixin", "Diyaarinta ololeyaasha, tijaabinta xayeysiisyada iyo warbixin ku salaysan xog dhab ah. Miisaaniyadda xayeysiiska waa gooni."],
    ],
    processTitle: "Laga bilaabo fikradda ilaa daabacaadda",
    process: [
      ["01", "Faham", "Waxaan isla qeexaynaa hadafka, baraha iyo shaqada la qabanayo."],
      ["02", "Diyaari oo ansixi", "Waxaan diyaarinnaa nuxurka, kadibna kula eegnaa ka hor daabacaadda."],
      ["03", "Daabac oo hagaaji", "Waxaan maamulnaa ololaha lagu heshiiyey, kana warbixinnaa natiijada dhabta ah."],
    ],
    workTitle: "Eeg tusaalooyinka shaqadeenna",
    workIntro: "Tusaalooyinkan waxay ka mid yihiin shaqooyinkeennii hore. Waxay muujinayaan naqshadaha iyo muuqaallada, ma aha tirooyin iib ama natiijooyin aan la xaqiijin.",
    cases: [
      { name: "Tigaadsan Diagnostics", type: "Qalabka caafimaadka · Boorar iyo muuqaal", image: "/media/work/tigaadsan-diabetes.jpg", alt: "Naqshad xayeysiis hore oo Tigaadsan ah", href: "/work/tigaadsan-diagnostics" },
      { name: "Binu Khalifa Computers", type: "Elektaroonig · Naqshad xayeysiis", image: "/media/work/binu-laptop.jpg", alt: "Naqshad xayeysiis hore oo Binu Khalifa ah", href: "/work/binu-khalifa-computers" },
    ],
    caseLink: "Eeg mashruuca",
    allWork: "Eeg dhammaan shaqadeenna",
    faqTitle: "Su’aalaha inta badan la isweydiiyo",
    faq: [
      ["Baraha bulshada kee ayaad maamushaan?", "Facebook, Instagram iyo TikTok, iyadoo ku xiran xirmada iyo oggolaanshaha maamulka ee aan ku heshiinno."],
      ["Ma ansixin karaa nuxurka ka hor daabacaadda?", "Haa. Waxaan isla dejinnaa habka dib-u-eegista si sixitaanka loo sameeyo ka hor inta aan la daabicin."],
      ["Lacagta xayeysiiska ma ku jirtaa adeegga?", "Miisaaniyadda xayeysiiska iyo qiimaha adeegga si gaar ah ayaa looga heshiinayaa ka hor bilaabidda ololaha."],
    ],
    closing: "Aan xoojinno muuqaalka ganacsigaaga.",
    closingText: "Noo sheeg ganacsigaaga iyo waxa aad rabto inaad gaarto. Waxaan kuu soo jeedinaynaa halka kugu habboon ee aad ka bilaabi karto.",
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
