"use client";

// Our services as cards. The three monthly services are in the packages (navy cards, link to pricing);
// custom work has "Get a Quote", which opens the assistant (a few questions; the team sends the price on WhatsApp).
import { ArrowRight, ArrowUpRight, Clapperboard, Code2, Megaphone, Palette, PenTool, QrCode, Share2, Target, type LucideIcon } from "lucide-react";
import { askAssistant } from "@/lib/ask";
import { bi, useLang, type Bi } from "@/lib/i18n";

type Service = { Icon: LucideIcon; title: Bi; desc: Bi; ask?: Bi };

const MONTHLY: Service[] = [
  { Icon: Share2, title: bi("Social Media Management", "Maamulka Baraha Bulshada"), desc: bi("Facebook, Instagram and TikTok: posting, captions and replies, every week", "Facebook, Instagram iyo TikTok: daabacaad, qoraallo iyo jawaabo, toddobaad kasta") },
  { Icon: Clapperboard, title: bi("Video Filming & AI Videos", "Duubis & Muuqaallo AI"), desc: bi("On-location shoots at your business, plus AI videos made from your product photos", "Duubis goobtaada ah, iyo muuqaallo AI ah oo laga sameeyo sawirrada alaabtaada") },
  { Icon: Palette, title: bi("Posters & Graphic Design", "Posters & Naqshado"), desc: bi("Offers, new stock and announcements, designed to look like your brand", "Dalabyo, alaab cusub iyo ogeysiisyo, oo u eg astaanta ganacsigaaga") },
];

const CUSTOM: Service[] = [
  { Icon: Code2, title: bi("Websites & Apps", "Website & Apps"), desc: bi("A business website, online store, booking system or custom app for your business", "Website ganacsi, online shop, booking ama app u gaar ah ganacsigaaga"), ask: bi("I need a website", "Website ayaan rabaa") },
  { Icon: PenTool, title: bi("Logo & Branding", "Logo & Branding"), desc: bi("Logo, brand colors and a complete business identity", "Logo, midabada iyo aqoonsiga ganacsiga oo dhan"), ask: bi("I need a logo and branding", "Logo iyo branding ayaan rabaa") },
  { Icon: Target, title: bi("Meta Advertising Campaigns", "Olole xayeysiis Meta"), desc: bi("Precisely targeted Facebook and Instagram campaigns: planning, management and reporting", "Olole Facebook iyo Instagram target sax ah leh: qorshe, maamul iyo warbixin"), ask: bi("I need a Meta advertising campaign", "Olole xayeysiis Meta ayaan rabaa") },
  { Icon: Megaphone, title: bi("Event Filming & Additional Videos", "Duubis munaasabad & Muuqaallo dheeri ah"), desc: bi("Grand openings, conferences or celebrations; additional designs, videos or AI-generated videos", "Furitaan, shir ama xaflad; naqshado, muuqaallo ama muuqaallo AI dheeri ah"), ask: bi("I need event filming", "Duubis munaasabad ayaan rabaa") },
  { Icon: QrCode, title: bi("QR Menus, WhatsApp Business & Google Maps", "QR menu, WhatsApp Business & Google Maps"), desc: bi("A QR code menu, a professionally configured WhatsApp Business account, and a Google Maps listing for your business", "Menu QR ah, WhatsApp Business habeysan, iyo ganacsigaaga oo Google Maps laga helo"), ask: bi("I need a QR menu, WhatsApp Business and Google Maps", "QR menu, WhatsApp Business iyo Google Maps ayaan rabaa") },
];

export default function CustomWork() {
  const { t, pick } = useLang();
  return (
    <section id="services" className="scroll-mt-24 bg-mist py-16 lg:py-24 dark:bg-slate-900/40">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <h2 className="text-[clamp(30px,4.4vw,52px)] font-extrabold leading-none tracking-tight text-ink dark:text-white">{t("Our Services", "Adeegyadeena")}</h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
          {t("Monthly work comes in the packages. For anything else, click", "Shaqada bille ah waxay ku jirtaa xirmooyinka. Wixii kale, riix")} <b className="text-ink dark:text-white">{t("Get a Quote", "Hel qiimo")}</b>{t(", answer a few questions, and we\u2019ll send you a quote via WhatsApp", ", ka jawaab dhowr su\u2019aalood, qiimahana WhatsApp-ka ayaan kuugu soo diraynaa")}
        </p>

        {/* Monthly: navy cards */}
        <h3 className="mt-10 text-xs font-bold uppercase tracking-[0.12em] text-brand dark:text-sky-300">{t("In the monthly packages", "Xirmooyinka bille ah")}</h3>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {MONTHLY.map(({ Icon, title, desc }) => (
            <li key={title.en}>
              <a href="#pricing" className="group flex h-full flex-col rounded-2xl bg-ink p-5 text-white sm:p-6 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-950/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-glow motion-reduce:transform-none">
                <span className="flex items-center gap-3 md:block">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-glow/15 text-glow md:h-11 md:w-11"><Icon size={21} aria-hidden="true" /></span>
                  <span className="font-display block text-lg font-bold leading-tight md:mt-5 md:text-xl">{pick(title)}</span>
                </span>
                <span className="mt-3 flex-1 text-sm leading-relaxed text-slate-300 md:mt-2">{pick(desc)}</span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sun md:mt-5">
                  {t("View Packages", "Eeg xirmooyinka")} <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
                </span>
              </a>
            </li>
          ))}
        </ul>

        {/* Custom: white cards with Get a Quote */}
        <h3 className="mt-10 text-xs font-bold uppercase tracking-[0.12em] text-brand dark:text-sky-300">{t("Custom work, priced for you", "Shaqo gaar ah, qiimo kuu gaar ah")}</h3>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTOM.map(({ Icon, title, desc, ask }) => (
            <li key={title.en} className="flex flex-col rounded-2xl bg-white p-5 ring-1 sm:p-6 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
              <div className="flex items-center gap-3 sm:block">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand/10 text-brand sm:h-11 sm:w-11 dark:bg-sky-400/10 dark:text-sky-300"><Icon size={21} aria-hidden="true" /></span>
                <h4 className="font-display text-lg font-bold leading-tight text-ink sm:mt-5 sm:text-xl dark:text-white">{pick(title)}</h4>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 sm:mt-2 dark:text-slate-400">{pick(desc)}</p>
              <button type="button" onClick={() => askAssistant(pick(ask!))}
                className="mt-4 inline-flex items-center gap-1.5 self-start rounded-full border-[1.5px] border-ink px-4 py-2 text-sm font-semibold text-ink transition hover:bg-ink hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-ink">
                {t("Get a Quote", "Hel qiimo")} <ArrowUpRight size={15} />
              </button>
            </li>
          ))}
          <li className="flex flex-col justify-center rounded-2xl border-2 border-dashed border-slate-300 p-6 dark:border-slate-700">
            <p className="font-display text-xl font-bold text-ink dark:text-white">{t("Something else?", "Wax kale?")}</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t("Tell the assistant what you need and we\u2019ll send a quote on WhatsApp", "U sheeg kaaliyaha waxaad u baahan tahay, qiimahana WhatsApp-ka ayaan kuugu soo diraynaa")}</p>
            <button type="button" onClick={() => askAssistant(t("I need a custom service", "Adeeg gaar ah ayaan rabaa"))}
              className="mt-5 inline-flex items-center gap-1.5 self-start rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-glow">
              {t("Get a Quote", "Hel qiimo")} <ArrowUpRight size={15} />
            </button>
          </li>
        </ul>
      </div>
    </section>
  );
}
