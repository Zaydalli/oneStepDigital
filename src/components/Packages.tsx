"use client";

// Monthly packages in the style of the OneStep flyer. PACKAGES and MonthStrip are shared with other sections.
import { Camera, Check, ChevronRight, Image as ImageIcon, Play, Sparkles } from "lucide-react";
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

// The lines every package shares (from the OneStep flyer).
const COMMON = [
  bi("Script, edit, voice-over & captions", "Script, Edit, Voice Over & Captions"),
  bi("FB/IG & TikTok page management", "Maamulka Bogagga FB/IG & TikTok"),
  bi("Meta ads management", "Maamulka Xayeysiisyada Meta"),
  bi("Support, advice & a monthly report", "Taageero, La-talin & Warbixin Bille ah"),
];

const EXTRAS = [
  bi("A website or app for your service", "Website ama App ku habboon adeeggaaga"), bi("Logo design", "Sameynta Logo"),
  bi("Extra designs & videos", "Naqshado & Muuqaallo dheeri ah"), bi("QR menu", "QR Menu"),
  bi("Meta campaign planning & management", "Maamulka & Qorsheynta Ololayaasha Meta"), bi("WhatsApp Business setup", "Habeynta WhatsApp Business"),
  bi("Google Maps listing & setup", "Ku darista & Habeynta Google Maps"),
];

/** Flyer-style packages: white cards, big price, navy arched panel with what's included, "Buy now" to WhatsApp. */
export default function Packages() {
  const { t, pick, lang } = useLang();
  return (
    <section id="pricing" className="scroll-mt-20 bg-[linear-gradient(180deg,#0B4FD8_0%,#1D6BF0_55%,#2F86F6_100%)] py-16 text-white lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-extrabold uppercase leading-[0.95] tracking-tight">
            <span className="block text-[clamp(26px,4.4vw,54px)]">Social Media Management</span>
            <span className="mt-2 block text-[clamp(18px,2.6vw,30px)] text-sun">{t("Monthly Packages", "Xirmooyinka Bishii")}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-blue-100">{t("Choose the package that suits your business", "Dooro xirmada ku habboon ganacsigaaga")}</p>
        </div>

        <div className="mx-auto mt-10 grid max-w-md gap-6 lg:mt-14 lg:max-w-none lg:grid-cols-3 lg:items-center lg:gap-7">
          {PACKAGES.map(p => (
            <article key={p.key} aria-labelledby={`pkg-${p.key}`}
              className={`flex flex-col overflow-hidden rounded-3xl bg-white text-ink shadow-[0_24px_50px_-20px_rgba(4,20,70,0.55)] ${p.recommended ? "ring-4 ring-glow lg:-my-4 lg:py-2" : ""}`}>
              <div className="px-7 pb-6 pt-7 text-center">
                <h3 id={`pkg-${p.key}`} className="font-display text-xl font-extrabold uppercase tracking-wide">{p.name}</h3>
                {p.recommended && <p className="mt-1 text-xs font-bold uppercase tracking-wider text-brand">{t("Most popular", "Kan ugu caansan")}</p>}
                <p className="font-display mt-3 text-[64px] font-extrabold leading-none tabular-nums text-brand">
                  <span className="align-top text-[30px]">$</span>{p.price}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-500">{t("per month", "bishii")}</p>
              </div>
              <div className="flex flex-1 flex-col rounded-t-[50%_36px] bg-ink px-7 pb-7 pt-9 text-white sm:rounded-t-[50%_44px]">
                <ul className="space-y-2.5 text-[15px]">
                  {[...p.lines, ...COMMON].map((l, i) => (
                    <li key={l.en} className={`flex gap-2.5 ${i < p.lines.length ? "font-bold" : "text-slate-200"}`}>
                      <Check size={17} strokeWidth={3} className="mt-0.5 shrink-0 text-glow" />{pick(l)}
                    </li>
                  ))}
                </ul>
                <a href={waLink(p, lang)} target="_blank" rel="noopener noreferrer"
                  className="mt-7 inline-flex items-center justify-center gap-1 rounded-full bg-sun px-6 py-3.5 text-[15px] font-extrabold uppercase tracking-wide text-ink transition hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink">
                  {t("Buy now", "Iibso hadda")} <ChevronRight size={18} strokeWidth={3} />
                  <span className="sr-only"> — {p.name}, WhatsApp</span>
                </a>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-blue-100">{t("Each video: up to 60 seconds", "Muuqaal kasta: Ugu badnaan 60 ilbiriqsi")}</p>

        <div className="mt-12 rounded-3xl bg-white/10 p-6 ring-1 ring-white/20 sm:p-8">
          <h3 className="font-display text-lg font-bold">{t("Extra services", "Adeegyo dheeri ah")}</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {EXTRAS.map(x => <li key={x.en} className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium">{pick(x)}</li>)}
          </ul>
          <button type="button" onClick={() => askAssistant(t("Which package is right for my business?", "Xirmadee igu habboon ganacsigayga?"))}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sun">
            {t("Not sure? Ask which package fits you", "Ma hubtid? Weydii xirmada kugu habboon")}
          </button>
        </div>
      </div>
    </section>
  );
}
