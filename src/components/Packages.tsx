"use client";

// Monthly packages. Laptops: three cards side by side. Phones: a package switcher and one card,
// so all three prices are visible at once and nothing is cut off at the screen edge.
// Each card shows its month as a small strip of tiles (designs, filmed videos, AI videos, the filming visit).
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { KeyboardEvent, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Camera, Check, ChevronDown, Image as ImageIcon, Play, Sparkles } from "lucide-react";
import { bi, useLang, type Bi, type Lang } from "@/lib/i18n";
import { askAssistant } from "@/lib/ask";

type Item = "post" | "video" | "ai" | "shoot";
export type Pkg = { key: string; name: string; price: number; tag: Bi; recommended?: boolean; lines: Bi[]; note?: Bi; month: Partial<Record<Item, number>> };

// Contents follow the OneStep rate card.
export const PACKAGES: Pkg[] = [
  { key: "basic", name: "Basic", price: 69, tag: bi("Graphic Designs & Filmed Videos", "Naqshado & Muuqaallo Duubis ah"),
    lines: [bi("6 designs", "6 Naqshadood"), bi("2 filmed videos", "2 Muuqaal oo duubis ah")], month: { post: 6, video: 2 } },
  { key: "standard", name: "Standard", price: 99, tag: bi("Professional Designs, Filmed & AI-Generated Videos", "Naqshado & Muuqaallo Duubis & AI-ba leh"), recommended: true,
    lines: [bi("8 designs", "8 Naqshadood"), bi("2 filmed videos", "2 Muuqaal oo duubis ah"), bi("2 AI-generated videos", "2 Muuqaal oo AI ah")],
    note: bi("For AI-generated videos, we use images of your products and premises", "Muuqaallada AI waxaan u adeegsannaa sawirrada alaabtaada iyo goobtaada"), month: { post: 8, video: 2, ai: 2 } },
  { key: "premium", name: "Premium", price: 149, tag: bi("Filming, AI & Graphic Design", "Duubis, AI & naqshado"),
    lines: [bi("10 designs", "10 Naqshadood"), bi("3 filmed videos", "3 Muuqaal oo duubis ah"), bi("3 AI-generated videos", "3 Muuqaal oo AI ah")],
    note: bi("6 videos a month: 3 filmed and 3 AI-generated", "6 muuqaal bishii: 3 duubis ah iyo 3 AI ah"), month: { post: 10, video: 3, ai: 3 } },
];

const INCLUDED = [
  bi("Monthly content plan", "Qorshaha nuxurka bisha"), bi("Video concepts and scriptwriting", "Fikradaha iyo qoraalka muuqaallada"),
  bi("Editing and voice-over, if needed", "Tafatir iyo cod-sharraxaad haddii loo baahdo"), bi("Social media copywriting", "Qorista qoraallada baraha bulshada"),
  bi("Management of Facebook, Instagram and TikTok", "Maamulidda Facebook, Instagram iyo TikTok"),
  bi("Management of Facebook and Instagram ads", "Maamulidda xayeysiisyada Facebook iyo Instagram"), bi("Monthly performance report", "Warbixinta waxqabadka bisha"),
];

const TILE: Record<Item, { label: Bi; cls: string; Icon: typeof Play }> = {
  post: { label: bi("designs", "naqshad"), cls: "bg-brand text-white", Icon: ImageIcon },
  video: { label: bi("filmed videos", "muuqaal la duubay"), cls: "bg-ink text-white ring-1 ring-white/25", Icon: Play },
  ai: { label: bi("AI videos", "muuqaal AI"), cls: "bg-glow text-ink", Icon: Sparkles },
  shoot: { label: bi("filming days", "maalin duubis"), cls: "bg-sun text-ink", Icon: Camera },
};

const waLink = (p: Pkg, lang: Lang) => `https://wa.me/252615894875?text=${encodeURIComponent(lang === "en"
  ? `Hi OneStep, I would like the ${p.name} package ($${p.price} per month). My name is ___, and my business is ___.`
  : `Salaan OneStep, waxaan rabaa xirmada ${p.name} ($${p.price} bishii). Magacaygu waa ___, ganacsigayguna waa ___.`)}`;

/** The month in tiles: one tile per design, video and filming visit. */
export function MonthStrip({ p }: { p: Pkg }) {
  const { t, pick } = useLang();
  const items = (Object.keys(TILE) as Item[]).filter(i => p.month[i]);
  const tiles = items.flatMap(item => Array.from({ length: p.month[item] || 0 }, () => item));
  return (
    <>
      <div role="img" aria-label={`${t("Each month", "Bishii")}: ${items.map(i => `${p.month[i]} ${pick(TILE[i].label)}`).join(", ")}`} className="flex flex-wrap gap-1">
        {tiles.map((item, i) => {
          const tile = TILE[item];
          return <span key={i} aria-hidden="true" className={`flex h-6 w-6 items-center justify-center rounded-[5px] ${tile.cls}`}>
            <tile.Icon size={13} strokeWidth={2.4} fill={item === "video" ? "currentColor" : "none"} />
          </span>;
        })}
      </div>
      <p aria-hidden="true" className="mt-2 text-[11px] leading-snug opacity-70">{items.map(i => `${p.month[i]} ${pick(TILE[i].label)}`).join(" · ")}</p>
    </>
  );
}

function PackageCard({ p, sticker = true }: { p: Pkg; sticker?: boolean }) {
  const { t, pick, lang } = useLang();
  const dark = p.recommended;
  return (
    <article className={`relative flex h-full flex-col rounded-[22px] p-6 ${dark ? "bg-ink text-white shadow-xl shadow-slate-900/20 dark:bg-gradient-to-b dark:from-ink-soft dark:to-ink dark:ring-1 dark:ring-sky-400/30" : "bg-white text-ink ring-1 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-slate-800"}`}>
      {dark && sticker && <span className="absolute -top-3 left-6 -rotate-2 rounded-sm bg-sun px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink shadow-sm">{t("Recommended", "Lagu taliyay")}</span>}
      <h3 className="font-display text-xl font-bold">{p.name}</h3>
      <p className={`text-sm ${dark ? "text-slate-300" : "text-slate-500 dark:text-slate-400"}`}>{pick(p.tag)}</p>
      <p className="font-display mt-4 flex items-baseline gap-1.5">
        <span className="text-[2.6rem] font-bold tabular-nums tracking-tight">${p.price}</span>
        <span className={`text-sm font-semibold ${dark ? "text-slate-300" : "text-slate-500"}`}>/ {t("month", "bishii")}</span>
      </p>
      <div className={`mt-5 rounded-xl p-3 ${dark ? "bg-white/5" : "bg-mist dark:bg-slate-800/60"}`}>
        <p className={`mb-2 text-[11px] font-semibold uppercase tracking-wide ${dark ? "text-slate-400" : "text-slate-500"}`}>{t("Your month", "Bishaada")}</p>
        <MonthStrip p={p} />
      </div>
      <ul className="mt-5 space-y-2">
        {p.lines.map(l => <li key={l.en} className="flex items-start gap-2 text-[15px] font-medium">
          <Check size={17} strokeWidth={3} className={`mt-0.5 shrink-0 ${dark ? "text-glow" : "text-brand"}`} />{pick(l)}</li>)}
      </ul>
      {p.note && <p className={`mt-4 border-l-[3px] border-sun pl-3 text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600 dark:text-slate-400"}`}>{pick(p.note)}</p>}
      <a href={waLink(p, lang)} target="_blank" rel="noopener noreferrer"
        className={`mt-6 flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-glow focus-visible:ring-offset-2 ${dark ? "bg-wa text-wa-ink hover:brightness-95" : "bg-white text-ink ring-1 ring-slate-300 hover:ring-2 hover:ring-wa dark:bg-transparent dark:text-white dark:ring-slate-600"}`}>
        <span className={dark ? "" : "text-wa"}><WhatsAppIcon size={18} /></span> {t("Order via WhatsApp", "Ka dalbo WhatsApp-ka")}
      </a>
    </article>
  );
}

export default function Packages() {
  const { t, pick } = useLang();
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
          <h2 className="text-[1.6rem] font-bold leading-[1.1] tracking-tight text-ink sm:text-[2.1rem] lg:text-[2.6rem] dark:text-white">{t("Monthly Packages", "Xirmooyinka bishii")}</h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">{t("Choose the package that suits your business", "Dooro xirmada ku habboon ganacsigaaga")}</p>
        </div>

        {/* Phones and tablets: pick a package, see its card */}
        <div className="mx-auto mt-8 max-w-md lg:hidden">
          <div role="tablist" aria-label={t("Packages", "Xirmooyinka")} onKeyDown={onKey}
            className="grid grid-cols-3 gap-1 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            {PACKAGES.map((p, i) => {
              const on = i === active;
              return (
                <button key={p.key} type="button" role="tab" id={`pkg-tab-${p.key}`} aria-selected={on} aria-controls="pkg-panel" tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={`relative rounded-xl px-1 pb-2.5 pt-3.5 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-glow ${on ? "text-white" : "text-ink dark:text-white"}`}>
                  {on && <motion.span layoutId="pkg-pill" aria-hidden="true" transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.18, duration: 0.4 }}
                    className="absolute inset-0 rounded-xl bg-ink dark:bg-brand" />}
                  {p.recommended && <span className="absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 -rotate-2 whitespace-nowrap rounded-sm bg-sun px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-ink shadow-sm">{t("Recommended", "Lagu taliyay")}</span>}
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
              {t("Every package also includes", "Xirmo kasta waxaa kale oo ku jira")} <ChevronDown size={16} className="transition group-open:rotate-180" />
            </summary>
            <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm text-slate-600 sm:grid-cols-2 dark:text-slate-300">
              {INCLUDED.map(x => <li key={x.en} className="flex gap-2"><Check size={15} strokeWidth={3} className="mt-0.5 shrink-0 text-brand" />{pick(x)}</li>)}
            </ul>
            <p className="mt-3 text-xs text-slate-500">{t("Each video: up to 60 seconds", "Muuqaal kasta: Ugu badnaan 60 ilbiriqsi")}</p>
          </details>
          <button type="button" onClick={() => askAssistant(t("Which package is right for my business?", "Xirmadee igu habboon ganacsigayga?"))}
            className="rounded-full px-5 py-3 text-sm font-semibold text-brand ring-1 ring-blue-200 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow dark:text-sky-300 dark:ring-slate-700 dark:hover:bg-slate-900">
            {t("Not sure? Ask the assistant which package is right for you", "Ma hubtid? Weydii kaaliyaha xirmada kugu habboon")}
          </button>
        </div>
      </div>
    </section>
  );
}
