import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Clapperboard, BarChart3, CheckCircle2, Share2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OneStepChat from "@/components/OneStepChat";
import JsonLd from "@/components/JsonLd";
import { marketing, type MarketingLanguage } from "@/lib/social-marketing";
import { socialMarketingRoutes } from "@/lib/social-marketing-routes";
import { siteUrl } from "@/lib/portfolio";

const icons = [CalendarDays, Clapperboard, Share2, BarChart3];
const whatsapp = "https://wa.me/252615894875";
const wrap = "mx-auto w-full max-w-5xl px-5 sm:px-8";

export default function SocialMarketingPage({lang}: {lang: MarketingLanguage}) {
  const c = marketing[lang];
  const url = `${siteUrl}${socialMarketingRoutes[lang]}`;
  return <>
    <JsonLd data={{"@context":"https://schema.org","@type":"Service","@id":`${url}#service`,name:c.heading,description:c.description,url,provider:{"@id":`${siteUrl}/#organization`,"@type":"Organization",name:"OneStep Digital"},areaServed:{"@type":"Country",name:"Somalia"},serviceType:"Social media marketing"}} />
    <Navbar />
    <main lang={lang} className="overflow-x-clip">
      <section className="bg-ink text-white pt-28 pb-14 sm:pt-36 sm:pb-16 lg:pt-40 lg:pb-20" aria-labelledby="marketing-heading">
        <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[1.25fr_.75fr] lg:gap-14`}>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.15em] text-glow">{c.eyebrow}</p>
            <h1 id="marketing-heading" className="mt-4 text-[clamp(2.25rem,5.5vw,3.65rem)] font-extrabold leading-[1.08] tracking-tight text-balance">{c.heading}</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">{c.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={whatsapp} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-wa px-5 py-3 text-sm font-bold text-wa-ink transition hover:brightness-95">{c.cta}<ArrowUpRight size={16} aria-hidden="true"/></a>
              <Link href="/#pricing" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-semibold transition hover:bg-white/10">{c.pricing}<ArrowRight size={15} aria-hidden="true"/></Link>
            </div>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/5 p-5 sm:p-7">
            <p className="text-xs font-semibold tracking-widest text-glow">{c.proofLabel}</p>
            <ul className="mt-4 space-y-2">
              {c.proof.map((label)=><li key={label} className="flex items-center gap-3 rounded-xl bg-white/[.07] p-3 text-sm font-medium leading-snug sm:text-base"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-glow/15 text-glow"><CheckCircle2 size={17}/></span>{label}</li>)}
            </ul>
          </div>
        </div>
      </section>
      <section className={`${wrap} py-14 sm:py-20`} aria-labelledby="marketing-services">
        <h2 id="marketing-services" className="font-display text-3xl font-semibold text-ink dark:text-white">{c.servicesTitle}</h2>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {c.services.map(([title,desc],i)=>{const Icon=icons[i];return <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"><div className="grid h-11 w-11 place-items-center rounded-xl bg-mist text-brand dark:bg-slate-800 dark:text-glow"><Icon size={22} aria-hidden="true"/></div><h3 className="mt-4 text-xl font-bold text-ink dark:text-white">{title}</h3><p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">{desc}</p></article>;})}
        </div>
      </section>
      <section className="bg-mist py-14 dark:bg-slate-900/60 sm:py-16" aria-labelledby="marketing-process">
        <div className={wrap}>
          <h2 id="marketing-process" className="font-display text-3xl font-semibold text-ink dark:text-white">{c.processTitle}</h2>
          <ol className="mt-7 grid gap-5 md:grid-cols-3">
            {c.process.map(([number,title,desc])=><li key={number} className="border-t border-slate-300 pt-4 dark:border-slate-700"><span className="font-mono text-sm font-semibold text-brand dark:text-glow">{number}</span><h3 className="mt-2 text-lg font-bold text-ink dark:text-white">{title}</h3><p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">{desc}</p></li>)}
          </ol>
        </div>
      </section>
      <section className={`${wrap} py-14 sm:py-20`} aria-labelledby="marketing-work">
        <h2 id="marketing-work" className="font-display text-3xl font-semibold text-ink dark:text-white">{c.workTitle}</h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">{c.workIntro}</p>
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          {c.cases.map(project=><article key={project.href} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="relative aspect-[4/3] bg-mist dark:bg-slate-800"><Image src={project.image} alt={project.alt} fill sizes="(max-width: 640px) 90vw, 45vw" className="object-contain"/></div>
            <div className="p-5"><p className="text-xs font-medium text-slate-500 dark:text-slate-400">{project.type}</p><h3 className="mt-2 text-xl font-bold text-ink dark:text-white">{project.name}</h3><Link href={project.href} className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand dark:text-glow">{c.caseLink}<ArrowUpRight size={15} aria-hidden="true"/></Link></div>
          </article>)}
        </div>
        <Link href="/work" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand dark:border-slate-700 dark:text-white">{c.allWork}<ArrowRight size={15} aria-hidden="true"/></Link>
      </section>
      <section className="border-y border-slate-100 bg-slate-50 py-14 dark:border-slate-800 dark:bg-slate-900/40 sm:py-16" aria-labelledby="marketing-faq">
        <div className={wrap}><h2 id="marketing-faq" className="font-display text-3xl font-semibold text-ink dark:text-white">{c.faqTitle}</h2><div className="mt-7 divide-y divide-slate-200 dark:divide-slate-700">{c.faq.map(([q,a])=><details key={q} className="group py-4"><summary className="cursor-pointer font-semibold text-ink dark:text-white">{q}</summary><p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">{a}</p></details>)}</div></div>
      </section>
      <section className="bg-ink py-14 text-white sm:py-16" aria-labelledby="marketing-contact"><div className={`${wrap} flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between`}><div><h2 id="marketing-contact" className="font-display text-3xl font-semibold max-w-xl">{c.closing}</h2><p className="mt-3 max-w-xl leading-relaxed text-slate-300">{c.closingText}</p></div><a href={whatsapp} className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-wa px-5 py-3 text-sm font-bold text-wa-ink hover:brightness-95">{c.cta}<ArrowUpRight size={16} aria-hidden="true"/></a></div></section>
    </main>
    <Footer />
    <OneStepChat />
  </>;
}
