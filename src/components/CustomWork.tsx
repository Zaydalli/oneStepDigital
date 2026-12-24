"use client";

// Our services as cards. The three monthly services are in the packages (navy cards, link to pricing);
// custom work has "Get a Quote", which opens the assistant (a few questions; the team sends the price on WhatsApp).
import { Plus, ArrowRight, ArrowUpRight, Bot, Clapperboard, Code2, Megaphone, Palette, PenTool, QrCode, Share2, Target, type LucideIcon } from "lucide-react";
import { askAssistant } from "@/lib/ask";
import { bi, useLang, type Bi } from "@/lib/i18n";
import { socialMarketingRoutes } from "@/lib/social-marketing-routes";

type Service = { Icon: LucideIcon; title: Bi; desc: Bi; ask?: Bi };

const MONTHLY: Service[] = [
  { Icon: Share2, title: bi("Social Media Management", "Maamulka Baraha Bulshada"), desc: bi("Facebook, Instagram and TikTok, run every week", "Facebook, Instagram iyo TikTok, toddobaad kasta") },
  { Icon: Clapperboard, title: bi("Video Filming & AI Videos", "Duubis & Muuqaallo AI"), desc: bi("Filmed at your business, plus AI videos of your products", "Duubis goobtaada iyo muuqaallo AI ah oo alaabtaada ah") },
  { Icon: Palette, title: bi("Posters & Graphic Design", "Posters & Naqshado"), desc: bi("Offers and new stock, in your brand's look", "Dalabyo iyo alaab cusub, qaabka ganacsigaaga") },
];

const CUSTOM: Service[] = [
  { Icon: Code2, title: bi("Websites & Apps", "Website & Apps"), desc: bi("Business website, online store, booking or custom app", "Website ganacsi, online shop, booking ama app gaar ah"), ask: bi("I need a website", "Website ayaan rabaa") },
  { Icon: PenTool, title: bi("Logo & Branding", "Logo & Branding"), desc: bi("Logo, colors and a full brand identity", "Logo, midabo iyo aqoonsi ganacsi oo dhan"), ask: bi("I need a logo and branding", "Logo iyo branding ayaan rabaa") },
  { Icon: Target, title: bi("Social Media Ad Campaigns", "Olole Xayeysiis Baraha Bulshada"), desc: bi("Targeted Facebook, Instagram, and TikTok ads, with reports showing results", "Xayeysiis FB/IG & TikTok oo la beegasanayo macaamiisha saxda ah, lehna warbixin muujineysa natiijada"), ask: bi("I need social media ads", "Xayeysiis baraha bulshada ayaan rabaa") },
  { Icon: Megaphone, title: bi("Event Filming & Extra Videos", "Duubis munaasabad & Muuqaallo dheeri ah"), desc: bi("Openings, conferences and celebrations", "Furitaan, shir iyo xaflado"), ask: bi("I need event filming", "Duubis munaasabad ayaan rabaa") },
  { Icon: QrCode, title: bi("QR Menu, WhatsApp & Maps", "QR Menu, WhatsApp & Maps"), desc: bi("QR menu, WhatsApp Business setup and a Google Maps listing", "QR menu, WhatsApp Business iyo Google Maps"), ask: bi("I need a QR menu, WhatsApp Business and Google Maps", "QR menu, WhatsApp Business iyo Google Maps ayaan rabaa") },
  { Icon: Bot, title: bi("AI Chatbot", "AI Chatbot"), desc: bi("A chatbot on your website or WhatsApp that answers customers 24/7", "Chatbot website-kaaga ama WhatsApp ka jawaaba macaamiisha 24/7"), ask: bi("I need an AI chatbot for my business", "AI Chatbot ayaan u rabaa ganacsigayga") },
];

export default function CustomWork() {
  const { t, pick, lang } = useLang();
  return (
    <section id="services" className="scroll-mt-24 bg-slate-50 py-12 lg:py-12 dark:bg-slate-900/40">
      <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
        <h2 className="text-[clamp(26px,3vw,38px)] font-extrabold leading-none tracking-tight text-ink dark:text-white">{t("Our Services", "Adeegyadeena")}</h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
          {t("Monthly work is in the packages. Anything else gets a quote on WhatsApp", "Shaqada bille ah waa xirmooyinka. Wixii kale qiimo ayaan WhatsApp-ka kuugu soo diraynaa")}
        </p>

        <a href={socialMarketingRoutes[lang]} className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand dark:text-glow">{t("Explore Social Media Marketing", "Eeg Adeegga Suuqgeynta Baraha Bulshada")} <ArrowRight size={15} aria-hidden="true" /></a>

        {/* Monthly: navy cards */}
        <h3 className="mt-7 text-xs font-bold uppercase tracking-[0.12em] text-brand dark:text-sky-300">{t("In the monthly packages", "Xirmooyinka bille ah")}</h3>
        <ul className="mt-4 grid gap-4 lg:grid-cols-3">
          {MONTHLY.map(({ Icon, title, desc }) => (
            <li key={title.en}>
              <details className="service-detail">
                <summary><span><Icon aria-hidden="true" size={20}/></span>{pick(title)}<Plus aria-hidden="true" size={17}/></summary>
                <p>{pick(desc)}</p>
                <a href="#pricing" className="service-link">{t("View Packages", "Eeg xirmooyinka")} <ArrowRight size={15} /></a>
              </details>
            </li>
          ))}
        </ul>

        {/* Custom: white cards with Get a Quote */}
        <h3 className="mt-7 text-xs font-bold uppercase tracking-[0.12em] text-brand dark:text-sky-300">{t("Custom work", "Shaqo gaar ah")}</h3>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTOM.map(({ Icon, title, desc, ask }) => (
            <li key={title.en}>
              <details className="service-detail">
                <summary><span><Icon aria-hidden="true" size={20}/></span>{pick(title)}<Plus aria-hidden="true" size={17}/></summary>
                <p>{pick(desc)}</p>
                <button type="button" className="service-link" onClick={()=>askAssistant(pick(ask!))}>{t("Get a Quote", "Hel qiimo")} <ArrowUpRight size={15}/></button>
              </details>
            </li>
          ))}
          <li className="other-service rounded-2xl border border-dashed sm:col-span-2 lg:col-span-3 border-slate-300 p-6 dark:border-slate-700">
            <p className="font-display text-xl font-bold text-ink dark:text-white">{t("Something else?", "Wax kale?")}</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t("Tell us what you need", "Noo sheeg waxaad u baahan tahay")}</p>
            <button type="button" onClick={() => askAssistant(t("I need a custom service", "Adeeg gaar ah ayaan rabaa"))}
              className="mt-5 inline-flex items-center gap-1.5 self-start rounded-full bg-wa px-4 py-2 text-sm font-semibold text-wa-ink transition hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-glow">
              {t("Get a Quote", "Hel qiimo")} <ArrowUpRight size={15} />
            </button>
          </li>
        </ul>
      </div>
    </section>
  );
}
