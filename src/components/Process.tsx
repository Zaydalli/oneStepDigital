"use client";

// How a month with OneStep runs. The steps are a real sequence, so they are numbered and joined by a line.
import { motion } from "framer-motion";
import { bi, useLang } from "@/lib/i18n";

const STEPS = [
  { title: bi("Research & Planning", "Baaris & Qorsheyn"), desc: bi("We learn about your business and your customers, then develop a monthly plan", "Waxaan barannaa ganacsigaaga iyo macaamiishaada, kadib qorshe bille ah ayaan dejinnaa") },
  { title: bi("Design & Filming", "Naqshadeyn & Duubis"), desc: bi("We prepare designs, videos (on-location and AI-generated), and advertisements", "Naqshadaha, muuqaallada (Goobta iyo AI) iyo xayeysiisyada ayaan diyaarinaa") },
  { title: bi("Management & Reporting", "Maamul & Warbixin"), desc: bi("We manage your pages and run ads, and send you a report every month", "Waan maamulnaa bogagga oo xayeysiinnaa, bil kastana warbixin ayaan kuu soo dirnaa") },
];

export default function Process() {
  const { t, pick } = useLang();
  return (
    <section id="process" className="scroll-mt-24 bg-mist py-16 lg:py-24 dark:bg-slate-900/40">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand dark:text-sky-300">{t("How do we work?", "Sidee u shaqaynaa?")}</p>
        <h2 className="mt-2 text-[1.6rem] font-bold leading-[1.1] tracking-tight text-ink sm:text-[2.1rem] lg:text-[2.6rem] dark:text-white">{t("Three simple steps", "Saddex tallaabo oo fudud")}</h2>

        <ol className="mt-8 grid gap-7 lg:mt-12 lg:grid-cols-3 lg:gap-8">
          {STEPS.map((s, i) => (
            <motion.li key={s.title.en} className="relative flex gap-4 lg:flex-col lg:gap-5"
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.4, delay: i * 0.1 }}>
              {i < STEPS.length - 1 && <span aria-hidden="true" className="absolute bottom-[-1.75rem] left-5 top-11 w-px bg-slate-300 lg:bottom-auto lg:left-14 lg:right-[-2rem] lg:top-5 lg:h-px lg:w-auto dark:bg-slate-700" />}
              <span className="font-display relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white dark:bg-white dark:text-ink">{i + 1}</span>
              <div>
                <h3 className="text-[17px] font-semibold text-ink dark:text-white">{pick(s.title)}</h3>
                <p className="mt-1 max-w-sm text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">{pick(s.desc)}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
