"use client";

// Packages as a month sheet: pick a package and see what lands in your month —
// designs, videos, the filming visit, the Meta ads running all month and the report at the end.
import { useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BarChart3, Camera, Check, ChevronDown, Image as ImageIcon, Play, Sparkles, Target } from "lucide-react";
import { askAssistant } from "@/lib/ask";

type Item = "post" | "video" | "ai" | "shoot" | "report";
type Pkg = {
  key: string; name: string; price: number; tag: string; recommended?: boolean;
  lines: string[]; note: string; plan: Partial<Record<Item, number[]>>;
};

// Contents follow the OneStep rate card. Day positions are an example of how a month is spread out.
const PACKAGES: Pkg[] = [
  { key: "digital", name: "Digital", price: 150, tag: "Naqshado & muuqaallo AI ah",
    lines: ["6 naqshadood", "2 muuqaal oo AI ah"], note: "Waxaan adeegsannaa sawirrada alaabtaada iyo goobtaada.",
    plan: { post: [1, 5, 9, 15, 19, 24], ai: [11, 22] } },
  { key: "duubis", name: "Duubis", price: 225, tag: "Duubis goobta ah & naqshado", recommended: true,
    lines: ["6 naqshadood", "2 muuqaal oo goobta lagu duubo", "1 booqasho duubis"], note: "Hal booqasho duubis bishii, hal goob oo magaalada ah.",
    plan: { post: [1, 5, 11, 15, 18, 24], shoot: [3], video: [8, 20] } },
  { key: "plus", name: "Duubis Plus", price: 300, tag: "Duubis, AI & naqshado",
    lines: ["10 naqshadood", "2 muuqaal oo goobta lagu duubo", "2 muuqaal oo AI ah", "1 booqasho duubis"], note: "4 muuqaal bishii: 2 duubis ah iyo 2 AI ah.",
    plan: { post: [1, 4, 6, 10, 12, 15, 17, 19, 22, 24], shoot: [3], video: [8, 20], ai: [13, 25] } },
];

const INCLUDED = ["Qorshaha nuxurka bisha", "Fikradaha iyo qoraalka muuqaallada", "Tafatir iyo cod-sharraxaad haddii loo baahdo",
  "Qorista qoraallada baraha bulshada", "Daabacaadda Facebook, Instagram iyo TikTok", "Maamulka xayeysiisyada Facebook iyo Instagram", "Warbixinta waxqabadka bisha"];

// Somali week starts on Saturday; Friday closes it.
const WEEK = ["Sab", "Axd", "Isn", "Tal", "Arb", "Kha", "Jim"];
const DAYS = 28;

const TILE: Record<Item, { label: string; cls: string; Icon: typeof Play }> = {
  post: { label: "Naqshad", cls: "bg-[#2563EB] text-white", Icon: ImageIcon },
  video: { label: "Muuqaal la duubay", cls: "bg-[#0B1530] text-white dark:bg-slate-200 dark:text-[#0B1530]", Icon: Play },
  ai: { label: "Muuqaal AI", cls: "bg-[#38BDF8] text-[#0B1530]", Icon: Sparkles },
  shoot: { label: "Maalinta duubista", cls: "bg-white text-[#0B1530] ring-1 ring-slate-300 dark:bg-slate-100", Icon: Camera },
  report: { label: "Warbixinta bisha", cls: "bg-white text-[#2563EB] ring-1 ring-blue-200 dark:bg-slate-100", Icon: BarChart3 },
};

function dayMap(p: Pkg) {
  const m = new Map<number, Item>();
  for (const [item, days] of Object.entries(p.plan) as [Item, number[]][]) for (const d of days) m.set(d, item);
  m.set(DAYS - 1, "report");
  return m;
}

const waLink = (p: Pkg) => `https://wa.me/252615894875?text=${encodeURIComponent(`Salaan OneStep, waxaan rabaa xirmada ${p.name} ($${p.price} bishii). Magacaygu waa ___, ganacsigayguna waa ___.`)}`;

/** Hand-drawn marker ring around the filming day. */
const MarkerRing = () => (
  <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-[18%] h-[136%] w-[136%]" aria-hidden="true">
    <path d="M52 7C79 5 95 25 93 51 91 79 70 95 46 93 21 91 5 72 7 47 9 23 27 9 57 10" fill="none" stroke="#FFD43B" strokeWidth="7" strokeLinecap="round" />
  </svg>
);

export default function Packages() {
  const [active, setActive] = useState(1); // Duubis (recommended)
  const reduce = useReducedMotion();
  const pkg = PACKAGES[active];
  const days = dayMap(pkg);
  const counts = (Object.keys(TILE) as Item[]).map(item => ({ item, n: [...days.values()].filter(v => v === item).length })).filter(c => c.n);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : PACKAGES.length - 1)) % PACKAGES.length;
    setActive(next);
    (e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[next])?.focus();
  };

  let order = 0; // stagger tiles in calendar order

  return (
    <section id="services" className="scroll-mt-24 bg-[#F4F7FD] py-20 lg:py-24 dark:bg-slate-900/40">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-[2.1rem] font-extrabold leading-[1.05] tracking-tight text-[#0B1530] sm:text-5xl dark:text-white">Maxaad helaysaa bil kasta?</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">Dooro xirmo — bishaada ayaa kuu buuxsamaysa: naqshadaha, muuqaallada, maalinta duubista iyo warbixinta dhammaadka bisha.</p>
        </div>

        {/* Package picker */}
        <div id="pricing" role="radiogroup" aria-label="Xirmooyinka" onKeyDown={onKey} className="mt-10 grid scroll-mt-28 grid-cols-3 gap-2 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200 sm:max-w-xl dark:bg-slate-900 dark:ring-slate-800">
          {PACKAGES.map((p, i) => (
            <button key={p.key} type="button" role="radio" aria-checked={i === active} tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}
              className={`relative rounded-xl px-2 py-2.5 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${i === active ? "bg-[#0B1530] text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}>
              {p.recommended && <span className="absolute -top-3 left-1/2 -translate-x-1/2 -rotate-2 whitespace-nowrap rounded-sm bg-[#FFD43B] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0B1530] shadow-sm">Lagu taliyay</span>}
              <span className="font-display block text-sm font-bold sm:text-base">{p.name}</span>
              <span className={`block text-xs tabular-nums ${i === active ? "text-sky-200" : "text-slate-500"}`}>${p.price}/bishii</span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
          {/* Month sheet */}
          <figure className="rounded-[22px] bg-white p-4 shadow-xl shadow-slate-900/5 ring-1 ring-slate-200 sm:p-6 dark:bg-slate-900 dark:ring-slate-800">
            <figcaption className="mb-4 flex items-baseline justify-between gap-3">
              <span className="font-display text-lg font-bold text-[#0B1530] dark:text-white">Bishaada — {pkg.name}</span>
              <span className="text-[11px] text-slate-500">Tusaale jadwal</span>
            </figcaption>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2" role="img"
              aria-label={`Tusaale jadwal bishii, xirmada ${pkg.name}: ${counts.map(c => `${c.n} ${TILE[c.item].label}`).join(", ")}, iyo xayeysiis Meta bisha oo dhan.`}>
              {WEEK.map(d => <span key={d} aria-hidden="true" className="pb-1 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400 sm:text-[11px]">{d}</span>)}
              {Array.from({ length: DAYS }, (_, i) => {
                const item = days.get(i);
                const t = item && TILE[item];
                const delay = item ? (order++) * 0.035 : 0;
                return (
                  <div key={i} aria-hidden="true" className="relative aspect-square rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <span className="absolute left-1 top-0.5 text-[9px] tabular-nums text-slate-400 sm:left-1.5 sm:top-1 sm:text-[10px]">{i + 1}</span>
                    <AnimatePresence mode="popLayout">
                      {t && (
                        <motion.div key={`${pkg.key}-${i}-${item}`} title={t.label}
                          initial={reduce ? false : { opacity: 0, scale: 0.55 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.6 }}
                          transition={{ duration: 0.22, delay: reduce ? 0 : delay }}
                          className={`absolute inset-[3px] flex items-center justify-center rounded-md sm:inset-1 ${t.cls}`}>
                          <t.Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} fill={item === "video" ? "currentColor" : "none"} />
                          {item === "shoot" && <MarkerRing />}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
            {/* Ads run across the whole month, in every package */}
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#0B1530] px-3 py-2 text-xs text-white ring-1 ring-transparent sm:text-sm dark:bg-slate-800 dark:ring-slate-700">
              <Target size={16} className="shrink-0 text-[#38BDF8]" />
              <span><b className="tabular-nums">$50</b> xayeysiis Meta — bisha oo dhan socda</span>
            </div>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-300">
              {counts.map(({ item, n }) => {
                const t = TILE[item];
                return <li key={item} className="flex items-center gap-1.5">
                  <span className={`flex h-5 w-5 items-center justify-center rounded ${t.cls}`}><t.Icon size={12} strokeWidth={2.4} fill={item === "video" ? "currentColor" : "none"} /></span>
                  <span><b className="tabular-nums">{n}</b> {t.label}</span>
                </li>;
              })}
            </ul>
          </figure>

          {/* Price and order */}
          <div className="lg:sticky lg:top-28">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{pkg.tag}</p>
            <p className="font-display mt-1 flex items-baseline gap-2 text-[#0B1530] dark:text-white">
              <span className="text-6xl font-extrabold tabular-nums tracking-tight">${pkg.price}</span>
              <span className="text-base font-semibold text-slate-500">/ bishii</span>
            </p>
            <ul className="mt-5 space-y-2.5">
              {pkg.lines.map(l => <li key={l} className="flex items-start gap-2.5 text-[15px] font-medium text-[#0B1530] dark:text-slate-100">
                <Check size={18} strokeWidth={3} className="mt-0.5 shrink-0 text-[#2563EB]" />{l}</li>)}
              <li className="flex items-start gap-2.5 text-[15px] font-medium text-[#0B1530] dark:text-slate-100"><Check size={18} strokeWidth={3} className="mt-0.5 shrink-0 text-[#2563EB]" />$50 xayeysiis Meta ah</li>
            </ul>
            <p className="mt-4 border-l-4 border-[#FFD43B] pl-3 text-sm text-slate-600 dark:text-slate-300">{pkg.note}</p>
            <details className="group mt-5 rounded-xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-[#0B1530] dark:text-white [&::-webkit-details-marker]:hidden">
                Xirmo kasta waxaa kale oo ku jira ({INCLUDED.length}) <ChevronDown size={16} className="transition group-open:rotate-180" />
              </summary>
              <ul className="mt-3 grid gap-1.5 text-sm text-slate-600 dark:text-slate-300">{INCLUDED.map(x => <li key={x}>· {x}</li>)}</ul>
              <p className="mt-3 text-xs text-slate-500">Muuqaal kasta: ugu badnaan 60 ilbiriqsi.</p>
            </details>
            <a href={waLink(pkg)} target="_blank" rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-4 font-bold text-[#06240f] shadow-lg shadow-green-900/10 transition hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1530] focus-visible:ring-offset-2">
              Ka dalbo {pkg.name} WhatsApp-ka
            </a>
            <button type="button" onClick={() => askAssistant(`Su'aal ayaan ka qabaa xirmada ${pkg.name}`)}
              className="mt-3 w-full rounded-full px-6 py-3 text-sm font-semibold text-[#2563EB] hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] dark:text-sky-300 dark:hover:bg-slate-800">
              Su'aal ma qabtaa? Weydii kaaliyaha
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
