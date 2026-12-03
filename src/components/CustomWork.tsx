"use client";

// Work without a fixed price, on the navy panel. "Hel qiimo" opens the assistant, which asks a few
// questions and sends the brief to the team (Trello); the approved price comes back on WhatsApp.
import { ArrowUpRight, Code2, MapPin, Palette, Clapperboard, Target } from "lucide-react";
import { askAssistant } from "@/lib/ask";

const JOBS = [
  { Icon: Code2, title: "Website & apps", desc: "Website ganacsi, online shop, booking ama app u gaar ah ganacsigaaga.", ask: "Website ayaan rabaa" },
  { Icon: Palette, title: "Logo & branding", desc: "Logo, midabada iyo aqoonsiga ganacsiga oo dhan.", ask: "Logo iyo branding ayaan rabaa" },
  { Icon: Target, title: "Olole xayeysiis Meta", desc: "Olole Facebook iyo Instagram oo ka weyn $50-ka xirmada: qorshe, maamul iyo warbixin.", ask: "Olole xayeysiis Meta ayaan rabaa" },
  { Icon: Clapperboard, title: "Duubis munaasabad & muuqaallo dheeri", desc: "Furitaan, shir ama xaflad; naqshado, muuqaallo ama muuqaallo AI dheeri ah.", ask: "Duubis munaasabad ayaan rabaa" },
  { Icon: MapPin, title: "QR menu, WhatsApp Business & Google Maps", desc: "Menu QR ah, WhatsApp Business oo la habeeyay, iyo ganacsigaaga oo Google Maps laga helo.", ask: "QR menu, WhatsApp Business iyo Google Maps ayaan rabaa" },
];

export default function CustomWork() {
  return (
    <section id="custom" className="scroll-mt-24 bg-white py-16 lg:py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        {/* overflow-clip (not hidden) keeps the sticky heading working on laptops */}
        <div className="relative overflow-clip rounded-[28px] bg-gradient-to-br from-[#0B1530] via-[#0B1530] to-[#132a5e] p-6 text-white shadow-2xl shadow-slate-900/20 ring-1 ring-white/10 sm:rounded-[32px] sm:p-10 lg:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-[#2563EB]/25 blur-[100px]" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="text-[1.85rem] font-extrabold leading-[1.05] tracking-tight sm:text-[2.6rem] lg:text-5xl">Shaqo gaar ah? Qiimo ayaan kuu diyaarinaynaa.</h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                Riix <b className="text-white">Hel qiimo</b>, ka jawaab dhowr su&apos;aalood, qiimahana WhatsApp-ka ayaan kuugu soo diraynaa.
              </p>
            </div>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {JOBS.map(({ Icon, title, desc, ask }) => (
                <li key={title} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:gap-6 sm:py-6">
                  <div className="flex flex-1 gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#38BDF8]"><Icon size={22} /></span>
                    <div>
                      <h3 className="font-display text-lg font-bold sm:text-xl">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-300">{desc}</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => askAssistant(ask)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white hover:text-[#0B1530] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] sm:self-center">
                    Hel qiimo <ArrowUpRight size={16} />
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
