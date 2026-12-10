"use client";

// Hero: what OneStep does in one line, and a picture of it built from the real offer:
// a WhatsApp chat that turns into an order, the Duubis month (same tiles as the packages) and the Meta ads report.
// No stock photos and no invented results.
import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowRight, BarChart3, CalendarDays, Check, CheckCheck, Megaphone, PenLine, Scissors, Send } from "lucide-react";
import { motion } from "framer-motion";
import { MonthStrip, PACKAGES } from "@/components/Packages";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { bi, useLang } from "@/lib/i18n";

const waLink = (text: string) => `https://wa.me/252615894875?text=${encodeURIComponent(text)}`;
const PROOF = [bi("Packages tailored to your needs", "Xirmooyin ku saleysan baahidaada"), bi("Modern marketing", "Suuqgeyn casri ah"), bi("Monthly reporting", "Warbixin bille ah")];
const BARS = [30, 42, 36, 55, 62, 74, 92];
// What else every package includes, as one-word chips inside the chat reply.
const EXTRAS = [
  { Icon: CalendarDays, label: bi("Planning", "Qorshe") }, { Icon: PenLine, label: bi("Scripts", "Qoraal") }, { Icon: Scissors, label: bi("Editing", "Tafatir") },
  { Icon: Send, label: bi("Pages", "Daabacaad") }, { Icon: Megaphone, label: bi("Ads", "Xayeysiis") }, { Icon: BarChart3, label: bi("Reports", "Warbixin") },
];
const featured = PACKAGES.find(p => p.recommended) ?? PACKAGES[0];
const GRAD = "bg-gradient-to-r from-brand to-[#06B6D4] bg-clip-text text-transparent dark:from-blue-400 dark:to-cyan-300";

export default function Hero() {
  const { t, pick, lang } = useLang();
  // Same props on server and client (reduced motion is handled by MotionConfig on the page).
  const rise = (delay: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay } });

  return (
    <section id="home" className="relative overflow-hidden bg-white pb-14 pt-24 sm:pb-20 sm:pt-28 lg:pb-16 lg:pt-24 dark:bg-slate-950">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 -z-0 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px] dark:bg-brand/15" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:items-start px-5 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:gap-10 lg:px-8">
        <div className="lg:pt-12">
          <motion.p {...rise(0)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-sm sm:text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
            </span>
            Digital marketing studio · <span className="text-brand dark:text-sky-300">{t("Mogadishu", "Muqdisho")}</span>
          </motion.p>

          <motion.h1 {...rise(0.05)} className="mt-5 text-[1.75rem] font-bold leading-[1.08] tracking-tight text-ink sm:text-[2.6rem] lg:text-[2.4rem] xl:text-[2.75rem] dark:text-white">
            {t("Stop Losing Customers", "Jooji Luminta Macaamiisha")}{" "}
            {/* gradient lines scaled so every line ends at the same point (measured per language) */}
            {lang === "so"
              ? <span className={`block text-[0.89em] ${GRAD}`}>Kobci Ganacsiga .. Kordhi Iibka</span>
              : <span className={`block text-[1.13em] ${GRAD}`}><span className="block">Grow Your Business.</span><span className="block">Increase Your Sales.</span></span>}
          </motion.h1>

          <motion.p {...rise(0.1)} className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            {t("We manage your social media, film engaging videos, design promotional posters, plan successful advertising campaigns, and build a website or app tailored to your business",
              "Waxaan kuu maamuleynaa barahaaga bulshada, kuu duubeynaa muuqaallo qurux badan, kuu naqshadeeneynaa posters, kuu qorsheeneynaa olole xayeysiis oo guuleysta, kuuna dhiseynaa Website ama App ugaar ah ganacsigaaga")}
          </motion.p>

          <motion.div {...rise(0.15)} className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
            <a href={waLink(t("Hi OneStep, I would like to know more about your packages.", "Salaan OneStep, waxaan rabaa inaan wax ka ogaado xirmooyinkiinna."))} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-wa px-6 py-3.5 text-[15px] font-bold text-wa-ink shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-glow focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950">
              <WhatsAppIcon size={19} /> {t("Chat with Us on WhatsApp", "Nagala hadal WhatsApp-ka")}
            </a>
            <a href="#pricing"
              className="inline-flex items-center justify-center gap-1.5 rounded-full px-6 py-3.5 text-[15px] font-semibold text-ink ring-1 ring-slate-200 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-glow dark:text-white dark:ring-slate-700 dark:hover:bg-slate-900">
              {t("View Packages", "Eeg xirmooyinka")} <ArrowRight size={16} />
            </a>
          </motion.div>

          <motion.ul {...rise(0.2)} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
            {PROOF.map(p => <li key={p.en} className="flex items-center gap-1.5"><Check size={15} strokeWidth={3} className="text-brand dark:text-sky-300" />{pick(p)}</li>)}
          </motion.ul>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}

/** The navy stage: phone chat, Meta ads card and the Duubis month card. Decorative, so hidden from screen readers. */
function HeroVisual() {
  const { t } = useLang();
  const pop = (delay: number, y = 18) => ({ initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const } });
  const card = "rounded-2xl bg-white p-3 text-ink shadow-xl shadow-slate-900/15 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-slate-700";
  return (
    <div aria-hidden="true" className="relative mx-auto h-[432px] w-full max-w-[400px] max-[379px]:h-[456px] sm:h-[464px] lg:h-[520px] lg:max-w-[460px]">
      <div className="absolute inset-x-0 bottom-0 top-7 overflow-hidden rounded-[28px] bg-ink ring-1 ring-white/10 lg:left-8 lg:top-10">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand/45 blur-3xl" />
        <div className="absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-glow/20 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.14] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:18px_18px]" />
        <motion.div {...pop(0.15, 40)} className="absolute left-5 top-8 w-[200px] max-[379px]:top-10 max-[379px]:w-[184px] sm:left-8 sm:w-[220px] lg:left-[14%] lg:top-10 lg:w-[248px]">
          <PhoneChat />
        </motion.div>
      </div>

      <motion.div {...pop(0.4)} className={`absolute right-0 top-0 w-[168px] max-[379px]:w-[148px] sm:w-[190px] lg:-right-3 lg:w-[176px] ${card}`}>
        <p className="flex items-center gap-2 text-[13px] font-bold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand/10 text-brand dark:text-sky-300"><BarChart3 size={15} /></span>
          {t("Meta Ads", "Xayeysiis Meta")}
        </p>
        <div className="mt-3 flex h-11 items-end gap-1">
          {BARS.map((h, i) => <span key={i} style={{ height: `${h}%` }} className={`flex-1 rounded-[3px] ${i === BARS.length - 1 ? "bg-brand" : "bg-brand/20 dark:bg-sky-400/25"}`} />)}
        </div>
        <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">{t("Monthly report", "Warbixin bille ah")}</p>
      </motion.div>

      <motion.div {...pop(0.55)} className={`absolute -bottom-4 right-0 w-[196px] sm:-bottom-2 sm:w-[220px] lg:-bottom-3 lg:left-0 lg:right-auto lg:w-[248px] ${card}`}>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{t(`${featured.name} package`, `Xirmada ${featured.name}`)}</p>
          <p className="font-display text-sm font-bold">${featured.price}<span className="text-[10px] font-semibold text-slate-500"> / {t("month", "bishii")}</span></p>
        </div>
        {/* phones: tiles only, so the card stays clear of the chat */}
        <div className="max-sm:[&>p]:hidden"><MonthStrip p={featured} /></div>
      </motion.div>
    </div>
  );
}

function PhoneChat() {
  const { t, pick } = useLang();
  return (
    <div className="rounded-[30px] bg-[#05091A] p-[7px] shadow-2xl shadow-black/40 ring-1 ring-white/15">
      <div className="overflow-hidden rounded-[24px] bg-[#EEF2F7]">
        <div className="flex items-center gap-2 bg-white px-3 pb-2 pt-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-mist ring-1 ring-slate-200">
            <Image src="/logo.webp" alt="" width={18} height={18} />
          </span>
          <span className="leading-tight">
            <b className="block text-[12px] text-ink">OneStep Digital</b>
            <span className="text-[10px] font-medium text-emerald-600">online</span>
          </span>
        </div>
        <div className="space-y-1.5 px-2.5 pb-16 pt-3 text-[11px] leading-snug text-ink lg:text-[12px]">
          <Msg me>{t("Hi, what is included in the Standard package?", "Salaan, xirmada Standard maxaa ku jira?")}</Msg>
          <Msg>
            {t("8 designs, 2 filmed + 2 AI videos.", "8 naqshadood, 2 muuqaal duubis iyo 2 muuqaal AI.")} <b>$99</b> {t("per month", "bishii")}
            <span className="mt-1.5 grid grid-cols-2 gap-1 border-t border-slate-100 pt-1.5">
              {EXTRAS.map(({ Icon, label }) => (
                <span key={label.en} className="flex items-center gap-1 rounded-md bg-mist px-1.5 py-0.5 text-[10px] font-medium text-ink lg:text-[10.5px]">
                  <Icon size={10} className="shrink-0 text-brand" />{pick(label)}
                </span>
              ))}
            </span>
          </Msg>
          <Msg me className="hidden lg:block">{t("Let\u2019s get started!", "Aan bilowno!")}</Msg>
        </div>
      </div>
    </div>
  );
}

function Msg({ me, className = "", children }: { me?: boolean; className?: string; children: ReactNode }) {
  return (
    <p className={`w-fit max-w-[86%] rounded-xl px-2.5 py-1.5 shadow-sm ${me ? "ml-auto rounded-br-sm bg-[#D9FDD3]" : "rounded-bl-sm bg-white"} ${className}`}>
      {children}{me && <CheckCheck size={12} className="ml-1 inline align-[-2px] text-sky-500" />}
    </p>
  );
}
