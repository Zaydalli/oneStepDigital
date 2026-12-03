"use client";

// Monthly packages. Laptops: three cards side by side. Phones: a package switcher and one card,
// so all three prices are visible at once and nothing is cut off at the screen edge.
// Each card shows its month as a small strip of tiles (designs, filmed videos, AI videos, the filming visit).
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { KeyboardEvent, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Camera, Check, ChevronDown, Image as ImageIcon, Play, Sparkles } from "lucide-react";
import { askAssistant } from "@/lib/ask";

type Item = "post" | "video" | "ai" | "shoot";
export type Pkg = { key: string; name: string; price: number; tag: string; recommended?: boolean; lines: string[]; note: string; month: Partial<Record<Item, number>> };

// Contents follow the OneStep rate card.
export const PACKAGES: Pkg[] = [
  { key: "digital", name: "Digital", price: 150, tag: "Naqshado & muuqaallo AI ah",
    lines: ["6 naqshadood", "2 muuqaal oo AI ah"], note: "Waxaan adeegsannaa sawirrada alaabtaada iyo goobtaada.", month: { post: 6, ai: 2 } },
  { key: "duubis", name: "Duubis", price: 225, tag: "Duubis goobta ah & naqshado", recommended: true,
    lines: ["6 naqshadood", "2 muuqaal oo goobta lagu duubo", "1 booqasho duubis"], note: "Hal booqasho duubis bishii, hal goob oo magaalada ah.", month: { post: 6, video: 2, shoot: 1 } },
  { key: "plus", name: "Duubis Plus", price: 300, tag: "Duubis, AI & naqshado",
    lines: ["10 naqshadood", "2 muuqaal oo goobta lagu duubo", "2 muuqaal oo AI ah", "1 booqasho duubis"], note: "4 muuqaal bishii: 2 duubis ah iyo 2 AI ah.", month: { post: 10, video: 2, ai: 2, shoot: 1 } },
];

const INCLUDED = ["Qorshaha nuxurka bisha", "Fikradaha iyo qoraalka muuqaallada", "Tafatir iyo cod-sharraxaad haddii loo baahdo",
  "Qorista qoraallada baraha bulshada", "Daabacaadda Facebook, Instagram iyo TikTok", "Maamulka xayeysiisyada Facebook iyo Instagram", "Warbixinta waxqabadka bisha"];

const TILE: Record<Item, { label: string; cls: string; Icon: typeof Play }> = {
  post: { label: "naqshad", cls: "bg-brand text-white", Icon: ImageIcon },
  video: { label: "muuqaal la duubay", cls: "bg-ink text-white ring-1 ring-white/25", Icon: Play },
  ai: { label: "muuqaal AI", cls: "bg-glow text-ink", Icon: Sparkles },
  shoot: { label: "maalin duubis", cls: "bg-sun text-ink", Icon: Camera },
};

const waLink = (p: Pkg) => `https://wa.me/252615894875?text=${encodeURIComponent(`Salaan OneStep, waxaan rabaa xirmada ${p.name} ($${p.price} bishii). Magacaygu waa ___, ganacsigayguna waa ___.`)}`;

/** The month in tiles: one tile per design, video and filming visit. */
export function MonthStrip({ p }: { p: Pkg }) {
  const items = (Object.keys(TILE) as Item[]).filter(i => p.month[i]);
  const tiles = items.flatMap(item => Array.from({ length: p.month[item] || 0 }, () => item));
  return (
    <>
      <div role="img" aria-label={`Bishii: ${items.map(i => `${p.month[i]} ${TILE[i].label}`).join(", ")}`} className="flex flex-wrap gap-1">
        {tiles.map((item, i) => {
          const t = TILE[item];
          return <span key={i} aria-hidden="true" className={`flex h-6 w-6 items-center justify-center rounded-[5px] ${t.cls}`}>
            <t.Icon size={13} strokeWidth={2.4} fill={item === "video" ? "currentColor" : "none"} />
          </span>;
        })}
      </div>
      <p aria-hidden="true" className="mt-2 text-[11px] leading-snug opacity-70">{items.map(i => `${p.month[i]} ${TILE[i].label}`).join(" · ")}</p>
    </>
  );
}

function PackageCard({ p, sticker = true }: { p: Pkg; sticker?: boolean }) {
  const dark = p.recommended;
  return (
    <article className={`relative flex h-full flex-col rounded-[22px] p-6 ${dark ? "bg-ink text-white shadow-xl shadow-slate-900/20 dark:bg-gradient-to-b dark:from-ink-soft dark:to-ink dark:ring-1 dark:ring-sky-400/30" : "bg-white text-ink ring-1 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-slate-800"}`}>
      {dark && sticker && <span className="absolute -top-3 left-6 -rotate-2 rounded-sm bg-sun px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink shadow-sm">Lagu taliyay</span>}
      <h3 className="font-display text-xl font-bold">{p.name}</h3>
      <p className={`text-sm ${dark ? "text-slate-300" : "text-slate-500 dark:text-slate-400"}`}>{p.tag}</p>
      <p className="font-display mt-4 flex items-baseline gap-1.5">
        <span className="text-[2.6rem] font-bold tabular-nums tracking-tight">${p.price}</span>
        <span className={`text-sm font-semibold ${dark ? "text-slate-300" : "text-slate-500"}`}>/ bishii</span>
      </p>
      <div className={`mt-5 rounded-xl p-3 ${dark ? "bg-white/5" : "bg-mist dark:bg-slate-800/60"}`}>
        <p className={`mb-2 text-[11px] font-semibold uppercase tracking-wide ${dark ? "text-slate-400" : "text-slate-500"}`}>Bishaada</p>
        <MonthStrip p={p} />
      </div>
      <ul className="mt-5 space-y-2">
        {[...p.lines, "$50 xayeysiis Meta ah"].map(l => <li key={l} className="flex items-start gap-2 text-[15px] font-medium">
          <Check size={17} strokeWidth={3} className={`mt-0.5 shrink-0 ${dark ? "text-glow" : "text-brand"}`} />{l}</li>)}
      </ul>
      <p className={`mt-4 border-l-[3px] border-sun pl-3 text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600 dark:text-slate-400"}`}>{p.note}</p>
      <a href={waLink(p)} target="_blank" rel="noopener noreferrer"
        className={`mt-6 flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-glow focus-visible:ring-offset-2 ${dark ? "bg-wa text-wa-ink hover:brightness-95" : "bg-white text-ink ring-1 ring-slate-300 hover:ring-2 hover:ring-wa dark:bg-transparent dark:text-white dark:ring-slate-600"}`}>
        <span className={dark ? "" : "text-wa"}><WhatsAppIcon size={18} /></span> Ka dalbo WhatsApp-ka
      </a>
    </article>
  );
}

export default function Packages() {
  const [wide, setWide] = useState(true);
  const [active, setActive] = useState(() => Math.max(0, PACKAGES.findIndex(p => p.recommended)));
  const reduce = useReducedMotion();
  useEffect(() => { setWide(window.matchMedia("(min-width: 640px)").matches); }, []);
  const current = PACKAGES[active];

  // Arrow keys move between the package buttons (tab pattern).
  function onKey(e: KeyboardEvent) {
    const n = PACKAGES.length;
    const next = e.key === "ArrowRight" ? (active + 1) % n : e.key === "ArrowLeft" ? (active + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault(); setActive(next);
    document.getElementById(`pkg-tab-${PACKAGES[next].key}`)?.focus();
  }

  return (
    <section id="services" className="scroll-mt-24 bg-mist py-16 lg:py-24 dark:bg-slate-900/40">
      <div id="pricing" className="mx-auto max-w-6xl scroll-mt-24 px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-[1.6rem] font-bold leading-[1.1] tracking-tight text-ink sm:text-[2.1rem] lg:text-[2.6rem] dark:text-white">Xirmooyinka bishii</h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">Dooro xirmada ku habboon ganacsigaaga. Mid kasta waxaa ku jira $50 xayeysiis Meta ah iyo warbixin bille ah.</p>
        </div>

        {/* Phones and tablets: pick a package, see its card */}
        <div className="mx-auto mt-8 max-w-md lg:hidden">
          <div role="tablist" aria-label="Xirmooyinka" onKeyDown={onKey}
            className="grid grid-cols-3 gap-1 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            {PACKAGES.map((p, i) => {
              const on = i === active;
              return (
                <button key={p.key} type="button" role="tab" id={`pkg-tab-${p.key}`} aria-selected={on} aria-controls="pkg-panel" tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={`relative rounded-xl px-1 pb-2.5 pt-3.5 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-glow ${on ? "text-white" : "text-ink dark:text-white"}`}>
                  {on && <motion.span layoutId="pkg-pill" aria-hidden="true" transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.18, duration: 0.4 }}
                    className="absolute inset-0 rounded-xl bg-ink dark:bg-brand" />}
                  {p.recommended && <span className="absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 -rotate-2 whitespace-nowrap rounded-sm bg-sun px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-ink shadow-sm">Lagu taliyay</span>}
                  <span className={`relative block text-[13px] font-semibold leading-tight ${on ? "" : "text-slate-500 dark:text-slate-400"}`}>{p.name}</span>
                  <span className="font-display relative mt-1 block text-[1.25rem] font-bold leading-none tabular-nums">${p.price}</span>
                </button>
              );
            })}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={current.key} id="pkg-panel" role="tabpanel" aria-labelledby={`pkg-tab-${current.key}`} className="mt-4"
              initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}>
              <PackageCard p={current} sticker={false} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Laptops: three cards side by side */}
        <div className="mt-10 hidden grid-cols-3 gap-6 pt-4 lg:grid">
          {PACKAGES.map(p => <PackageCard key={p.key} p={p} />)}
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
          <details open={wide} className="group rounded-2xl bg-white p-5 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-ink dark:text-white [&::-webkit-details-marker]:hidden">
              Xirmo kasta waxaa kale oo ku jira <ChevronDown size={16} className="transition group-open:rotate-180" />
            </summary>
            <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm text-slate-600 sm:grid-cols-2 dark:text-slate-300">
              {INCLUDED.map(x => <li key={x} className="flex gap-2"><Check size={15} strokeWidth={3} className="mt-0.5 shrink-0 text-brand" />{x}</li>)}
            </ul>
            <p className="mt-3 text-xs text-slate-500">Muuqaal kasta: ugu badnaan 60 ilbiriqsi.</p>
          </details>
          <button type="button" onClick={() => askAssistant("Xirmadee igu habboon ganacsigayga?")}
            className="rounded-full px-5 py-3 text-sm font-semibold text-brand ring-1 ring-blue-200 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow dark:text-sky-300 dark:ring-slate-700 dark:hover:bg-slate-900">
            Ma hubtid? Weydii kaaliyaha xirmada kugu habboon
          </button>
        </div>
      </div>
    </section>
  );
}
