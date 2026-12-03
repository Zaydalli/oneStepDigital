"use client";

// Work without a fixed price. "Hel qiimo" opens the assistant, which asks a few questions and
// sends the brief to the team (Trello); the approved price comes back on WhatsApp.
import { ArrowUpRight, Code2, MapPin, Palette, Clapperboard, Target } from "lucide-react";
import { askAssistant } from "@/lib/ask";

const JOBS = [
  { Icon: Code2, title: "Website & apps", desc: "Website ganacsi, online shop, booking ama app u gaar ah ganacsigaaga.", ask: "Website ayaan rabaa" },
  { Icon: Palette, title: "Logo & branding", desc: "Logo, midabada iyo aqoonsiga ganacsiga oo dhan.", ask: "Logo iyo branding ayaan rabaa" },
  { Icon: Target, title: "Olole xayeysiis Meta", desc: "Olole Facebook iyo Instagram oo ka weyn $50-ka xirmada — qorshe, maamul iyo warbixin.", ask: "Olole xayeysiis Meta ayaan rabaa" },
  { Icon: Clapperboard, title: "Duubis munaasabad & muuqaallo dheeri", desc: "Furitaan, shir ama xaflad; naqshado, muuqaallo ama muuqaallo AI dheeri ah.", ask: "Duubis munaasabad ayaan rabaa" },
  { Icon: MapPin, title: "QR menu, WhatsApp Business & Google Maps", desc: "Menu QR ah, WhatsApp Business oo la habeeyay, iyo ganacsigaaga oo Google Maps laga helo.", ask: "QR menu, WhatsApp Business iyo Google Maps ayaan rabaa" },
];

export default function CustomWork() {
  return (
    <section id="custom" className="scroll-mt-24 bg-white py-20 lg:py-24 dark:bg-slate-950">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16 lg:px-8">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-[2.1rem] font-extrabold leading-[1.05] tracking-tight text-[#0B1530] sm:text-5xl dark:text-white">Shaqo gaar ah? Qiimo ayaan kuu diyaarinaynaa.</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Riix <b className="text-[#0B1530] dark:text-white">Hel qiimo</b> — kaaliyaha ayaa ku weydiinaya dhowr su&apos;aalood, kooxduna qiimaha waxay kuu soo diraysaa WhatsApp-ka, inta badan isla maalinta.
          </p>
        </div>
        <ul className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {JOBS.map(({ Icon, title, desc, ask }) => (
            <li key={title} className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:gap-6">
              <div className="flex flex-1 gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4F7FD] text-[#2563EB] dark:bg-slate-900 dark:text-sky-300"><Icon size={22} /></span>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0B1530] dark:text-white">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{desc}</p>
                </div>
              </div>
              <button type="button" onClick={() => askAssistant(ask)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-[#0B1530] px-5 py-2.5 text-sm font-semibold text-[#0B1530] transition hover:bg-[#0B1530] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] sm:self-center dark:border-slate-200 dark:text-slate-100 dark:hover:bg-slate-100 dark:hover:text-[#0B1530]">
                Hel qiimo <ArrowUpRight size={16} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
