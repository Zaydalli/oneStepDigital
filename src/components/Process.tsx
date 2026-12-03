"use client";

// How a month with OneStep runs. The steps are a real sequence, so they are numbered and joined by a line.
import { motion } from "framer-motion";

const STEPS = [
  { title: "Baaris & qorsheyn", desc: "Waxaan barannaa ganacsigaaga iyo macaamiishaada, kadib qorshe bille ah ayaan dejinaa." },
  { title: "Naqshadeyn & duubis", desc: "Naqshadaha, muuqaallada (goobta iyo AI) iyo xayeysiisyada ayaan diyaarinaa." },
  { title: "Daabacaad & warbixin", desc: "Waan daabacnaa oo xayeysiinaa, bil kastana warbixin ayaan kuu soo dirnaa." },
];

export default function Process() {
  return (
    <section id="process" className="scroll-mt-24 bg-[#F4F7FD] py-16 lg:py-24 dark:bg-slate-900/40">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#2563EB] dark:text-sky-300">Sidee u shaqaynaa?</p>
        <h2 className="mt-2 text-[1.85rem] font-extrabold leading-[1.05] tracking-tight text-[#0B1530] sm:text-[2.6rem] lg:text-5xl dark:text-white">Saddex tallaabo oo fudud</h2>

        <ol className="mt-8 grid gap-7 lg:mt-12 lg:grid-cols-3 lg:gap-8">
          {STEPS.map((s, i) => (
            <motion.li key={s.title} className="relative flex gap-4 lg:flex-col lg:gap-5"
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.4, delay: i * 0.1 }}>
              {i < STEPS.length - 1 && <span aria-hidden="true" className="absolute bottom-[-1.75rem] left-5 top-11 w-px bg-slate-300 lg:bottom-auto lg:left-14 lg:right-[-2rem] lg:top-5 lg:h-px lg:w-auto dark:bg-slate-700" />}
              <span className="font-display relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B1530] text-base font-extrabold text-white dark:bg-white dark:text-[#0B1530]">{i + 1}</span>
              <div>
                <h3 className="font-display text-xl font-bold text-[#0B1530] dark:text-white">{s.title}</h3>
                <p className="mt-1 max-w-sm text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
