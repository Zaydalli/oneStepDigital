"use client";

// All services, one row each. Monthly work links to the packages; custom work without a fixed price has "Get a Quote",
// which opens the assistant (a few questions; the team sends the price on WhatsApp).
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { askAssistant } from "@/lib/ask";
import { bi, useLang, type Bi } from "@/lib/i18n";

type Row = { title: Bi; desc: Bi; ask?: Bi };
// Wording from the OneStep website copy.
const ROWS: Row[] = [
  { title: bi("Social Media Management", "Maamulka Baraha Bulshada"), desc: bi("Facebook, Instagram and TikTok: posting, captions and replies, every week", "Facebook, Instagram iyo TikTok: daabacaad, qoraallo iyo jawaabo, toddobaad kasta") },
  { title: bi("Video Filming & AI Videos", "Duubis & Muuqaallo AI"), desc: bi("On-location shoots at your business, plus AI videos made from your product photos", "Duubis goobtaada ah, iyo muuqaallo AI ah oo laga sameeyo sawirrada alaabtaada") },
  { title: bi("Posters & Graphic Design", "Posters & Naqshado"), desc: bi("Offers, new stock and announcements, designed to look like your brand", "Dalabyo, alaab cusub iyo ogeysiisyo, oo u eg astaanta ganacsigaaga") },
  { title: bi("Websites & Apps", "Website & Apps"), desc: bi("A business website, online store, booking system or custom app for your business", "Website ganacsi, online shop, booking ama app u gaar ah ganacsigaaga"), ask: bi("I need a website", "Website ayaan rabaa") },
  { title: bi("Logo & Branding", "Logo & Branding"), desc: bi("Logo, brand colors and a complete business identity", "Logo, midabada iyo aqoonsiga ganacsiga oo dhan"), ask: bi("I need a logo and branding", "Logo iyo branding ayaan rabaa") },
  { title: bi("Meta Advertising Campaigns", "Olole xayeysiis Meta"), desc: bi("Precisely targeted Facebook and Instagram campaigns: planning, management and reporting", "Olole Facebook iyo Instagram target sax ah leh: qorshe, maamul iyo warbixin"), ask: bi("I need a Meta advertising campaign", "Olole xayeysiis Meta ayaan rabaa") },
  { title: bi("Event Filming & Additional Videos", "Duubis munaasabad & Muuqaallo dheeri ah"), desc: bi("Grand openings, conferences or celebrations; additional designs, videos or AI-generated videos", "Furitaan, shir ama xaflad; naqshado, muuqaallo ama muuqaallo AI dheeri ah"), ask: bi("I need event filming", "Duubis munaasabad ayaan rabaa") },
  { title: bi("QR Menus, WhatsApp Business & Google Maps", "QR menu, WhatsApp Business & Google Maps"), desc: bi("A QR code menu, a professionally configured WhatsApp Business account, and a Google Maps listing for your business", "Menu QR ah, WhatsApp Business habeysan, iyo ganacsigaaga oo Google Maps laga helo"), ask: bi("I need a QR menu, WhatsApp Business and Google Maps", "QR menu, WhatsApp Business iyo Google Maps ayaan rabaa") },
];

export default function CustomWork() {
  const { t, pick } = useLang();
  return (
    <section id="services" className="scroll-mt-24 bg-white pb-16 lg:pb-28 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-3xl text-[clamp(32px,5vw,64px)] font-extrabold leading-[1] tracking-tight text-ink dark:text-white">{t("Our Services", "Adeegyadeena")}</h2>
          <p className="max-w-sm text-slate-600 dark:text-slate-400">{t("Monthly work comes in the packages. For anything else, click", "Shaqada bille ah waxay ku jirtaa xirmooyinka. Wixii kale, riix")} <b className="text-ink dark:text-white">{t("Get a Quote", "Hel qiimo")}</b>{t(", answer a few questions, and we\u2019ll send you a quote via WhatsApp", ", ka jawaab dhowr su\u2019aalood, qiimahana WhatsApp-ka ayaan kuugu soo diraynaa")}</p>
        </div>
        <ul className="mt-10 border-t-[1.5px] border-ink dark:border-slate-600">
          {ROWS.map(r => (
            <li key={r.title.en} className="flex flex-col gap-3 border-b border-slate-300 py-6 sm:flex-row sm:items-center sm:gap-8 dark:border-slate-800">
              <h3 className="font-display text-[clamp(24px,3vw,38px)] font-bold leading-tight text-ink sm:w-[44%] dark:text-white">{pick(r.title)}</h3>
              <p className="flex-1 text-slate-600 dark:text-slate-400">{pick(r.desc)}</p>
              {r.ask
                ? <button type="button" onClick={() => askAssistant(pick(r.ask!))}
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border-[1.5px] border-ink px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-ink hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow sm:self-center dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-ink">
                    {t("Get a Quote", "Hel qiimo")} <ArrowUpRight size={16} />
                  </button>
                : <a href="#pricing" className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-1 py-2.5 text-sm font-semibold text-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-glow sm:self-center dark:text-sky-300">
                    {t("View Packages", "Eeg xirmooyinka")} <ArrowRight size={16} />
                  </a>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
