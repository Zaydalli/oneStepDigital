"use client";

// Work without a fixed price, on the navy panel. "Hel qiimo" opens the assistant, which asks a few
// questions and sends the brief to the team (Trello); the approved price comes back on WhatsApp.
import { ArrowUpRight, Code2, MapPin, Palette, Clapperboard, Target } from "lucide-react";
import { askAssistant } from "@/lib/ask";
import { bi, useLang } from "@/lib/i18n";

const JOBS = [
  { Icon: Code2, title: bi("Websites & Apps", "Website & Apps"), desc: bi("A business website, online store, booking system or custom app for your business", "Website ganacsi, online shop, booking ama app u gaar ah ganacsigaaga"), ask: bi("I need a website", "Website ayaan rabaa") },
  { Icon: Palette, title: bi("Logo & Branding", "Logo & Branding"), desc: bi("Logo, brand colors and a complete business identity", "Logo, midabada iyo aqoonsiga ganacsiga oo dhan"), ask: bi("I need a logo and branding", "Logo iyo branding ayaan rabaa") },
  { Icon: Target, title: bi("Meta Advertising Campaigns", "Olole xayeysiis Meta"), desc: bi("Precisely targeted Facebook and Instagram campaigns: planning, management and reporting", "Olole Facebook iyo Instagram target sax ah leh: qorshe, maamul iyo warbixin"), ask: bi("I need a Meta advertising campaign", "Olole xayeysiis Meta ayaan rabaa") },
  { Icon: Clapperboard, title: bi("Event Filming & Additional Videos", "Duubis munaasabad & Muuqaallo dheeri ah"), desc: bi("Grand openings, conferences or celebrations; additional designs, videos or AI-generated videos", "Furitaan, shir ama xaflad; naqshado, muuqaallo ama muuqaallo AI dheeri ah"), ask: bi("I need event filming", "Duubis munaasabad ayaan rabaa") },
  { Icon: MapPin, title: bi("QR Menus, WhatsApp Business & Google Maps", "QR menu, WhatsApp Business & Google Maps"), desc: bi("A QR code menu, a professionally configured WhatsApp Business account, and a Google Maps listing for your business", "Menu QR ah, WhatsApp Business habeysan, iyo ganacsigaaga oo Google Maps laga helo"), ask: bi("I need a QR menu, WhatsApp Business and Google Maps", "QR menu, WhatsApp Business iyo Google Maps ayaan rabaa") },
];

export default function CustomWork() {
  const { t, pick } = useLang();
  return (
    <section id="custom" className="scroll-mt-24 bg-white py-16 lg:py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        {/* overflow-clip (not hidden) keeps the sticky heading working on laptops */}
        <div className="relative overflow-clip rounded-[28px] bg-gradient-to-br from-ink via-ink to-ink-soft p-6 text-white shadow-2xl shadow-slate-900/20 ring-1 ring-white/10 sm:rounded-[32px] sm:p-10 lg:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-brand/25 blur-[100px]" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="text-[1.6rem] font-bold leading-[1.1] tracking-tight sm:text-[2.1rem] lg:text-[2.6rem]">{t("Need a Custom Service? We\u2019ll Prepare a Quote", "Shaqo gaar ah? Qiimo ayaan kuu diyaarinaynaa")}</h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                {t("Click", "Riix")} <b className="text-white">{t("Get a Quote", "Hel qiimo")}</b>{t(", answer a few questions, and we\u2019ll send you a quote via WhatsApp", ", ka jawaab dhowr su\u2019aalood, qiimahana WhatsApp-ka ayaan kuugu soo diraynaa")}
              </p>
            </div>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {JOBS.map(({ Icon, title, desc, ask }) => (
                <li key={title.en} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:gap-6 sm:py-6">
                  <div className="flex flex-1 gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-glow"><Icon size={22} /></span>
                    <div>
                      <h3 className="text-base font-semibold sm:text-[17px]">{pick(title)}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-300">{pick(desc)}</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => askAssistant(pick(ask))}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-glow sm:self-center">
                    {t("Get a Quote", "Hel qiimo")} <ArrowUpRight size={16} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
