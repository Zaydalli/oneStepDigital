"use client";

// Monthly packages in the style of the OneStep flyer. PACKAGES and MonthStrip are shared with other sections.
import { useState } from "react";
import { Bot, Camera, Check, ChevronRight, Image as ImageIcon, MapPin, Megaphone, MessageCircle, Monitor, PenTool, Play, QrCode, Sparkles } from "lucide-react";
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

// Wording and layout follow the OneStep packages flyer (Social_Post_3_4).
const FLYER: Record<string, Bi[]> = {
  basic: [bi("6 Posters", "6 Poster"), bi("2 Filmed Videos", "2 Muuqaal Duubis")],
  standard: [bi("8 Posters", "8 Poster"), bi("2 Filmed Videos", "2 Muuqaal Duubis"), bi("2 AI Videos", "2 Muuqaal AI")],
  premium: [bi("10 Posters", "10 Poster"), bi("3 Filmed Videos", "3 Muuqaal Duubis"), bi("3 AI Videos", "3 Muuqaal AI")],
};
const COMMON = [
  bi("Script, Edit, Voice Over & Captions", "Script, Edit, Voice Over & Captions"),
  bi("FB/IG & TikTok Page Management", "Maamulka Bogagga FB/IG & TikTok"),
  bi("Meta Ads Management", "Maamulka Xayeysiisyada Meta"),
  bi("Support, Advice & Monthly Report", "Taageero, La-talin & Warbixin Bille ah"),
];
const EXTRAS: { Icon: typeof Check; label: Bi }[] = [
  { Icon: Monitor, label: bi("A Website or App for your service", "Website ama App ku habboon adeeggaaga") },
  { Icon: PenTool, label: bi("Logo Design", "Sameynta Logo") },
  { Icon: ImageIcon, label: bi("Extra Designs & Videos", "Naqshado & Muuqaallo dheeri ah") },
  { Icon: QrCode, label: bi("QR Menu", "QR Menu") },
  { Icon: Megaphone, label: bi("Meta Campaign Management & Planning", "Maamulka & Qorsheynta Ololayaasha Meta") },
  { Icon: MessageCircle, label: bi("WhatsApp Business Setup", "Habeynta WhatsApp Business") },
  { Icon: Bot, label: bi("AI Chatbot", "AI Chatbot") },
  { Icon: MapPin, label: bi("Google Maps Listing & Setup", "Ku darista & Habeynta Google Maps") },
];

/** The packages flyer as a section: navy-to-blue background, white cards with the price on top,
 *  a navy arched panel with the list, and a "Buy now" button sitting on the card's bottom edge. */
export default function Packages() {
  const [selected, setSelected] = useState("standard");
  const { t, pick, lang } = useLang();
  return (
    <section id="pricing" className="scroll-mt-20 bg-[linear-gradient(160deg,#0B2A8F_0%,#0B4FD8_45%,#0A1E66_100%)] py-12 text-white lg:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-[clamp(24px,3vw,38px)] font-extrabold uppercase leading-none tracking-tight">{t("Social Media Management", "Maamulka Baraha Bulshada")}</h2>
          <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-40 rounded-full bg-gradient-to-r from-transparent via-glow to-transparent" />
          <p className="mt-4 text-[clamp(13px,1.6vw,18px)] font-semibold uppercase tracking-[0.3em] text-sky-300">{t("Monthly Packages", "Xirmooyinka Billaha ah")}</p>
        </div>

        <div role="group" aria-label={t("Monthly Packages", "Xirmooyinka Billaha ah")}
          className="mx-auto mt-7 flex max-w-sm rounded-2xl border border-white/20 bg-ink/35 p-1 lg:hidden">
          {PACKAGES.map(p => (
            <button key={p.key} type="button" aria-controls={`plan-${p.key}`}
              aria-pressed={selected === p.key} onClick={() => setSelected(p.key)}
              className="min-h-11 flex-1 rounded-xl text-sm font-semibold text-white aria-pressed:bg-white aria-pressed:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-glow">
              {p.name}
            </button>
          ))}
        </div>
        <div className="mx-auto mt-6 grid max-w-sm gap-12 lg:mt-14 lg:max-w-none lg:grid-cols-3 lg:items-start lg:gap-6">
          {PACKAGES.map(p => {
            const hi = p.recommended;
            return (
              <article key={p.key} id={`plan-${p.key}`} aria-labelledby={`pkg-${p.key}`}
                className={`${selected === p.key ? "block" : "hidden lg:block"} relative rounded-[26px] bg-gradient-to-b from-white to-blue-50 p-3 pb-9 text-ink shadow-[0_24px_50px_-20px_rgba(2,10,50,0.7)] ${hi ? "ring-[3px] ring-wa shadow-[0_0_44px_rgba(37,211,102,0.4)] lg:-mt-5" : "lg:mt-4"}`}>
                <p className="font-display py-4 text-center text-[clamp(44px,4.6vw,56px)] font-extrabold leading-none tabular-nums">${p.price}</p>
                <div className="rounded-b-[18px] rounded-t-[999px_90px] bg-gradient-to-b from-[#123A9C] to-ink px-5 pb-8 pt-7 text-white">
                  <h3 id={`pkg-${p.key}`} className="font-display text-center text-xl font-extrabold uppercase tracking-wide">{p.name}</h3>
                  <p className="mt-0.5 text-center text-xs font-bold uppercase tracking-wider text-sky-300">{t("Monthly package", "Xirmo bille ah")}</p>
                  <ul className="mt-5 divide-y divide-white/10 text-[14px]">
                    {[...(FLYER[p.key] ?? p.lines), ...COMMON].map((l, i) => (
                      <li key={l.en} className={`flex items-center gap-3 py-2.5 ${i < (FLYER[p.key]?.length ?? 0) ? "font-bold" : ""}`}>
                        <span aria-hidden="true" className="flex h-6 w-6 flex-none items-center justify-center rounded-full border-[1.5px] border-sky-300"><Check size={13} strokeWidth={3} className="text-sky-300" /></span>
                        {pick(l)}
                      </li>
                    ))}
                  </ul>
                </div>
                <a href={waLink(p, lang)} target="_blank" rel="noopener noreferrer"
                  className="absolute -bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-xl bg-wa px-8 py-3 text-[15px] font-extrabold uppercase tracking-wider text-wa-ink hover:brightness-95 shadow-lg shadow-blue-950/40 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  {t("Buy now", "Iibso hadda")} <ChevronRight size={18} strokeWidth={3} />
                  <span className="sr-only"> — {p.name}, WhatsApp</span>
                </a>
              </article>
            );
          })}
        </div>

        <div className="mt-16 flex items-center gap-4">
          <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-transparent to-white/50" />
          <h3 className="font-display text-center text-lg font-bold uppercase tracking-[0.2em] sm:text-xl">{t("Extra Services", "Adeegyo Dheeri ah")}</h3>
          <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-l from-transparent to-white/50" />
        </div>
        <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
          {EXTRAS.map(({ Icon, label }) => (
            <li key={label.en} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-[13px] font-medium">
              <Icon size={15} className="text-sky-300" aria-hidden="true" />{pick(label)}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center">
          <button type="button" onClick={() => askAssistant(t("Which package is right for my business?", "Xirmadee igu habboon ganacsigayga?"))}
            className="text-sm font-semibold text-sky-200 underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
            {t("Not sure? Ask the assistant which package is right for you", "Ma hubtid? Weydii kaaliyaha xirmada kugu habboon")}
          </button>
        </p>
      </div>
    </section>
  );
}
