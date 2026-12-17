"use client";

// Problem and solution in two short cards: today (scattered chats) and with OneStep (a monthly system).
// Each card opens with a small drawing of that state instead of a paragraph.
import { ArrowDown, ArrowRight, Check, CheckCheck, X } from "lucide-react";
import { motion } from "framer-motion";
import { MonthStrip, PACKAGES } from "@/components/Packages";
import { bi, useLang } from "@/lib/i18n";

const BEFORE = [bi("Orders get lost among numerous WhatsApp messages", "Dalabaad ku dhex luma fariimaha badan ee WhatsApp"), bi("Slow responses cause you to miss out on many customers", "Jawaab gaabis ah oo macaamiil badan kugu seegaan"), bi("Inactive pages and a lack of visibility on social media", "Pages aan active aheyn & Social Media oo aadan ka dhex muuqan")];
const AFTER = [bi("Consistent graphic designs and videos", "Naqshado iyo Muuqaallo joogto ah"), bi("Ads that target the right customers", "Xayeysiisyo beegsada macaamiisha saxda ah"), bi("Customers who contact you directly on WhatsApp", "Macaamiil toos u yimaada WhatsApp-kaaga")];
const featured = PACKAGES.find(p => p.recommended) ?? PACKAGES[0];

export default function About() {
  const { t, pick } = useLang();
  const show = (delay: number) => ({ initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.45, delay } });

  return (
    <section id="about" className="scroll-mt-24 bg-white py-16 lg:py-28 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-[0.06em] text-brand dark:text-sky-300">{t("The problem & the solution", "Dhibaatada & Xalka")}</p>
        <h2 className="mt-3 max-w-4xl text-[clamp(32px,5vw,64px)] font-extrabold leading-[1] tracking-tight text-ink dark:text-white">
          {t("Your business doesn\u2019t need more busywork. It needs a ", "Ganacsigu uma baahna mashquul, wuxuu u baahan yahay ")}<span className="text-brand dark:text-sky-300">{t("system", "nidaam")}</span>
        </h2>

        <div className="mt-8 grid items-stretch gap-3 lg:mt-12 lg:grid-cols-[1fr_auto_1fr] lg:gap-5">
          <motion.div {...show(0)} className="rounded-[22px] bg-slate-50 p-6 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <ScatteredChats />
            <p className="mt-5 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{t("Without a system", "Nidaam la\u2019aan")}</p>
            <ul className="mt-2 space-y-2">
              {BEFORE.map(b => <li key={b.en} className="flex items-start gap-2 text-[15px] font-medium text-ink dark:text-slate-200">
                <X size={17} strokeWidth={3} className="mt-0.5 shrink-0 text-red-500" />{pick(b)}</li>)}
            </ul>
          </motion.div>

          <div aria-hidden="true" className="flex items-center justify-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sun text-ink shadow-sm">
              <ArrowDown size={18} strokeWidth={2.6} className="lg:hidden" /><ArrowRight size={18} strokeWidth={2.6} className="hidden lg:block" />
            </span>
          </div>

          <motion.div {...show(0.12)} className="rounded-[22px] bg-ink p-6 text-white shadow-xl shadow-slate-900/15 dark:bg-gradient-to-b dark:from-ink-soft dark:to-ink dark:ring-1 dark:ring-sky-400/30">
            <OrderedMonth />
            <p className="mt-5 text-[11px] font-bold uppercase tracking-wide text-glow">{t("With OneStep", "OneStep la jir")}</p>
            <ul className="mt-2 space-y-2">
              {AFTER.map(b => <li key={b.en} className="flex items-start gap-2 text-[15px] font-medium">
                <Check size={17} strokeWidth={3} className="mt-0.5 shrink-0 text-glow" />{pick(b)}</li>)}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** Today: chat bubbles piling up, with an unread count. */
function ScatteredChats() {
  const lines = (w: string) => <><span className={`block h-1.5 ${w} rounded-full bg-slate-300 dark:bg-slate-600`} /><span className="mt-1 block h-1.5 w-2/3 rounded-full bg-slate-200 dark:bg-slate-700" /></>;
  return (
    <div aria-hidden="true" className="relative h-24">
      <span className="absolute left-1 top-2 w-36 -rotate-6 rounded-2xl rounded-bl-sm bg-white p-2.5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">{lines("w-24")}</span>
      <span className="absolute left-24 top-9 w-32 rotate-3 rounded-2xl rounded-br-sm bg-[#D9FDD3] p-2.5 shadow-sm dark:bg-emerald-900/60">{lines("w-20")}</span>
      <span className="absolute left-6 top-[3.75rem] w-40 -rotate-2 rounded-2xl rounded-bl-sm bg-white p-2.5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">{lines("w-28")}</span>
      <span className="absolute left-[11.5rem] top-0 flex h-7 min-w-7 items-center justify-center rounded-full bg-red-500 px-2 text-xs font-bold text-white shadow">23</span>
    </div>
  );
}

/** With OneStep: the month laid out, and an order arriving on WhatsApp. */
function OrderedMonth() {
  const { t } = useLang();
  return (
    <div aria-hidden="true" className="flex h-24 flex-col justify-between">
      <div className="[&_p]:hidden"><MonthStrip p={featured} /></div>
      <span className="inline-flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-sm bg-white px-3 py-1.5 text-xs font-semibold text-ink">
        {t("A new order has arrived", "Dalab cusub ayaa yimid")} <CheckCheck size={14} className="text-sky-500" />
      </span>
    </div>
  );
}
