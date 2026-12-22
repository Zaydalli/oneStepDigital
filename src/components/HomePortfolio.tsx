"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { bi, useLang } from "@/lib/i18n";
import { projects } from "@/lib/portfolio";

// Three different kinds of work on the homepage; the full portfolio also includes
// OneStep's own website. Keep the proof type visible so demos are not mistaken
// for commercial client outcomes.
const FEATURED = [
  {
    slug: "nibraas-education-center",
    label: bi("Education platform", "Madal waxbarasho"),
    headline: bi("Multilingual education website", "Website waxbarasho oo luqado badan leh"),
    alt: bi("Public English homepage of Nibraas Education Center", "Bogga Ingiriisiga ee Nibraas Education Center"),
    tint: "bg-[#E3F2EC] dark:bg-[#16342C]",
    video: false,
  },
  {
    slug: "baraada-coffee",
    label: bi("Live demo", "Tusaale tijaabo ah"),
    headline: bi("Café website & interactive menu", "Website maqaaxi iyo menu la dhex geli karo"),
    alt: bi("Baraada Coffee demonstration website homepage", "Bogga tijaabada website-ka Baraada Coffee"),
    tint: "bg-[#F3E8D8] dark:bg-[#352B20]",
    video: false,
  },
  {
    slug: "gunaanad",
    label: bi("Published video", "Muuqaal la daabacay"),
    headline: bi("Somali visual storytelling", "Sheeko Soomaaliyeed oo muuqaal ah"),
    alt: bi("Actual scene from the published Tuke iyo Gorgor video", "Muuqaal dhab ah oo ka mid ah Tuke iyo Gorgor"),
    tint: "bg-[#DCE8F8] dark:bg-[#1D3450]",
    video: true,
  },
];

export default function HomePortfolio() {
  const { t, pick } = useLang();
  return (
    <section id="portfolio" aria-labelledby="home-portfolio-heading" className="scroll-mt-24 bg-white py-12 dark:bg-slate-950 lg:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.06em] text-brand dark:text-sky-300">
              {t("Our Portfolio", "Portfolio-geenna")}
            </p>
            <h2 id="home-portfolio-heading" className="mt-3 text-[clamp(26px,3vw,38px)] font-extrabold leading-none tracking-tight text-ink dark:text-white">
              {t("Selected Work", "Shaqooyinkeenna")}
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
              {t("Explore real websites, an interactive demo and published creative work.", "Eeg tusaalooyinka website-yada, demo-ga la dhex geli karo iyo muuqaal la daabacay.")}
            </p>
          </div>
          <div className="flex flex-col items-start gap-2">
            <Link href="/work" className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 dark:bg-brand dark:hover:bg-blue-700 dark:focus-visible:ring-sky-300 dark:focus-visible:ring-offset-slate-950">
              {t("View Full Portfolio", "Eeg Portfolio-ga oo dhan")}
              <ArrowRight size={16} aria-hidden="true" className="transition group-hover:translate-x-0.5 motion-reduce:transform-none" />
            </Link>
            <span className="text-xs text-slate-500 dark:text-slate-400">{t("Full project details in English", "Faahfaahinta mashruucyada oo Ingiriisi ah")}</span>
          </div>
        </div>
        <div className="mt-7 grid gap-4 sm:mt-9 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {FEATURED.map((item) => {
            const project = projects.find((candidate) => candidate.slug === item.slug);
            if (!project) return null;
            return (
              <article key={project.slug} className="overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-950/10 motion-reduce:transform-none dark:border-slate-800 dark:bg-slate-900">
                <Link href={`/work/${project.slug}`} aria-label={`${t("View project", "Eeg mashruuca")}: ${project.name}`} className="group flex h-full flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand dark:focus-visible:ring-sky-300">
                  <div className={`p-3 pb-0 ${item.tint}`}>
                    <div className="overflow-hidden rounded-t-xl border border-slate-950/10 bg-white shadow-md dark:border-white/10">
                      {item.video ? <div aria-hidden="true" className="flex h-5 items-center justify-end bg-ink px-2.5 text-[10px] font-semibold text-slate-200">1:51 · 16:9</div> : <div aria-hidden="true" className="flex h-5 items-center gap-1 border-b border-slate-200 bg-slate-50 px-2.5"><span className="h-1.5 w-1.5 rounded-full bg-slate-400" /><span className="h-1.5 w-1.5 rounded-full bg-slate-400" /><span className="h-1.5 w-1.5 rounded-full bg-slate-400" /></div>}
                      {/* Actual approved capture or video frame, not a new mock-up. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={project.cover} alt={pick(item.alt)} width={item.video ? 1440 : 1348} height={item.video ? 810 : 926} loading="lazy" decoding="async" className={`block aspect-[16/9] h-auto w-full object-cover ${item.video ? "object-center" : "object-top"}`} />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.05em] text-brand dark:text-sky-300">{pick(item.label)}</p>
                    <h3 className="font-display mt-2 text-xl font-extrabold leading-tight tracking-tight text-ink dark:text-white">{project.name}</h3>
                    <p className="mb-4 mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{pick(item.headline)}</p>
                    <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-sm font-semibold text-brand dark:border-slate-800 dark:text-sky-300">
                      <span>{t("View project", "Eeg mashruuca")}</span>
                      <ArrowUpRight size={17} aria-hidden="true" className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none" />
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
