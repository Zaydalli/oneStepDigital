"use client";

// "What we do": every service as one row. Monthly work points to the packages; work without a fixed
// price has "Get a Quote", which opens the assistant (it asks a few questions, the team prices it on WhatsApp).
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { askAssistant } from "@/lib/ask";
import { bi, useLang, type Bi } from "@/lib/i18n";

type Row = { title: Bi; desc: Bi; ask?: Bi };
const ROWS: Row[] = [
  { title: bi("Social media management", "Maamulka baraha bulshada"), desc: bi("Facebook, Instagram and TikTok: posting, captions and replies, every week", "Facebook, Instagram iyo TikTok: daabacaad, qoraallo iyo jawaabo, toddobaad kasta") },
  { title: bi("Video filming & AI video", "Duubis & muuqaal AI"), desc: bi("On-location shoots at your business, plus AI videos made from your product photos", "Duubis goobtaada ah, iyo muuqaallo AI ah oo laga sameeyo sawirrada alaabtaada") },
  { title: bi("Posters & graphic design", "Posters & naqshad"), desc: bi("Offers, new stock and announcements, designed to look like your brand", "Dalabyo, alaab cusub iyo ogeysiisyo, oo u eg astaanta ganacsigaaga") },
  { title: bi("Meta advertising campaigns", "Olole xayeysiis Meta"), desc: bi("Precisely targeted Facebook and Instagram campaigns: planning, management and reporting", "Olole Facebook iyo Instagram target sax ah leh: qorshe, maamul iyo warbixin"), ask: bi("I need a Meta advertising campaign", "Olole xayeysiis Meta ayaan rabaa") },
  { title: bi("Websites & apps", "Website & Apps"), desc: bi("A business website, online store, booking system or custom app for your business", "Website ganacsi, online shop, booking ama app u gaar ah ganacsigaaga"), ask: bi("I need a website", "Website ayaan rabaa") },
  { title: bi("Logo & branding", "Logo & Branding"), desc: bi("Logo, brand colors and a complete business identity", "Logo, midabada iyo aqoonsiga ganacsiga oo dhan"), ask: bi("I need a logo and branding", "Logo iyo branding ayaan rabaa") },
  { title: bi("Event filming & extra videos", "Duubis munaasabad & muuqaallo dheeri ah"), desc: bi("Grand openings, conferences or celebrations; extra designs, videos or AI videos", "Furitaan, shir ama xaflad; naqshado, muuqaallo ama muuqaallo AI dheeri ah"), ask: bi("I need event filming", "Duubis munaasabad ayaan rabaa") },
  { title: bi("QR menu, WhatsApp Business & Google Maps", "QR menu, WhatsApp Business & Google Maps"), desc: bi("A QR code menu, a configured WhatsApp Business account and a Google Maps listing", "Menu QR ah, WhatsApp Business habeysan, iyo ganacsigaaga oo Google Maps laga helo"), ask: bi("I need a QR menu, WhatsApp Business and Google Maps", "QR menu, WhatsApp Business iyo Google Maps ayaan rabaa") },
];

export default function CustomWork() {
  const { t, pick } = useLang();
  return (
    <section id="services" className="scroll-mt-24 bg-white pb-16 lg:pb-28 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(36px,6vw,80px)] font-extrabold leading-[0.95] tracking-tight text-ink dark:text-white">{t("What we do", "Waxa aan qabanno")}</h2>
          <p className="max-w-sm text-slate-600 dark:text-slate-400">{t("Monthly work comes in the packages below. Everything else gets its own quote on WhatsApp.", "Shaqada bille ah waxay ku jirtaa xirmooyinka hoose. Wixii kale qiimo gaar ah ayaan WhatsApp-ka kuugu soo diraynaa.")}</p>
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
                : <a href="#pricing" className="inline-flex shrink-0 items-center gap-1.5 self-start px-1 py-2.5 text-sm font-semibold text-brand hover:underline sm:self-center dark:text-sky-300">
                    {t("In the packages", "Xirmooyinka")} <ArrowRight size={16} />
                  </a>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
