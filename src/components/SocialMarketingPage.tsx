import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Facebook, Instagram, Music2, Play, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OneStepChat from "@/components/OneStepChat";
import JsonLd from "@/components/JsonLd";
import { marketing, type MarketingLanguage } from "@/lib/social-marketing";
import { socialMarketingRoutes } from "@/lib/social-marketing-routes";
import { siteUrl } from "@/lib/portfolio";
import styles from "./SocialMarketingPage.module.css";

const caseLinks = [
  ["Tigaadsan Diagnostics", "tigaadsan-diagnostics"],
  ["Ugbaad Mall", "ugbaad-mall"],
  ["Deegan Computers", "deegan-company"],
  ["Binu Khalifa Computers", "binu-khalifa-computers"],
] as const;

const whatsapp = "https://wa.me/252615894875";
const clients = [
  ["/media/client-tigaadsan.webp", "Tigaadsan Diagnostics"],
  ["/media/client-binu-khalif.webp", "Binu Khalif Computers"],
  ["/media/client-deegan.webp", "Deegan Computers"],
];

export default function SocialMarketingPage({lang}: {lang: MarketingLanguage}) {
  const c = marketing[lang];
  const url = `${siteUrl}${socialMarketingRoutes[lang]}`;
  return <>
    <JsonLd data={{"@context":"https://schema.org","@type":"Service","@id":`${url}#service`,name:c.heading,description:c.description,url,provider:{"@id":`${siteUrl}/#organization`,"@type":"Organization",name:"OneStep Digital"},areaServed:{"@type":"Country",name:"Somalia"},serviceType:"Social media marketing"}} />
    <Navbar light />
    <main lang={lang} className={styles.marketing}>
      <section className={styles.hero} aria-labelledby="marketing-heading">
        <div className={styles.wrap + " " + styles.heroGrid}>
          <div>
            <h1 id="marketing-heading" className={styles.eyebrow}>{c.heading}</h1>
            <p className={styles.headline}>{c.hero[0]}<br/>{c.hero[1]}<br/><span>{c.hero[2]}</span></p>
            <p className={styles.intro}>{c.intro}</p>
            <div className={styles.actions}>
              <a href={whatsapp} className={styles.button}>{c.cta}<ArrowUpRight size={16} aria-hidden="true"/></a>
              <Link href="/work" className={styles.button + " " + styles.secondary}>{c.work}<ArrowUpRight size={15} aria-hidden="true"/></Link>
            </div>
            <div className={styles.platforms}>
              {[Facebook,Instagram,Music2].map((Icon,i)=><span key={i} className={styles.platformIcon}><Icon size={13} aria-hidden="true"/></span>)}
              <span className={styles.platformDivider}></span><span>Facebook · Instagram · TikTok</span>
            </div>
          </div>
          <div id="marketing-hero-visual" className={styles.visual}>
            <p className={styles.visualCaption}>{c.visualLabel}<small>{c.visualDesc}</small></p>
            <Image src="/media/work/marketing-ugbaad.png" width={1080} height={1080} alt="Ugbaad Mall promotional artwork" className={styles.paper + " " + styles.paperLeft} sizes="(max-width: 800px) 46vw, 320px" priority/>
            <Image src="/media/work/marketing-tigaadsan.jpg" width={1078} height={1060} alt="Tigaadsan Diagnostics product campaign poster" className={styles.paper + " " + styles.paperRight} sizes="(max-width: 800px) 46vw, 320px" priority/>
            <Link href="/work/deegan-company" aria-label={c.reelLabel} className={styles.reel}>
              <Image src="/media/work/marketing-deegan.jpg" fill sizes="(max-width: 800px) 30vw, 190px" className="object-cover" alt="Deegan Computers commercial video frame" priority/>
              <span className={styles.play}><Play size={15} fill="currentColor" aria-hidden="true"/></span>
            </Link>
            <span className={styles.tag}><Sparkles size={15} className="text-brand" aria-hidden="true"/>{c.visualTag}</span>
          </div>
        </div>
      </section>
      <section aria-label={c.clients} className={styles.wrap+" "+styles.strip}>
        <p>{c.clients}</p><div className={styles.brands}>
          {clients.map(([src,name])=><Image key={name} src={src} alt={name} width={112} height={44} className={styles.clientLogo}/>)}
        </div><span className={styles.regions}>{c.regions}</span>
      </section>
      <nav className={styles.wrap + " " + styles.caseLinks} aria-label={lang === "so" ? "Daraasadaha shaqadeenna" : "Client case studies"}>
        <p>{lang === "so" ? "Eeg mashruucyada" : "Explore case studies"}</p>
        <div>{caseLinks.map(([name, slug]) => <Link key={slug} href={`/work/${slug}`}>{name}<ArrowUpRight size={13} aria-hidden="true" /></Link>)}</div>
      </nav>
      <section className={styles.services} aria-labelledby="marketing-services">
        <div className={styles.wrap+" "+styles.servicesGrid}>
          <div><p className={styles.kicker}>{c.servicesLabel}</p><h2 id="marketing-services">{c.servicesTitle}</h2><p className={styles.servicesIntro}>{c.servicesIntro}</p></div>
          <div>{c.services.map(([title,desc],i)=><article key={title} className={styles.row}><span className={styles.num}>{String(i+1).padStart(2,"0")}</span><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div>
        </div>
      </section>
      <section className={styles.wrap+" "+styles.process} aria-label={c.processTitle}>
        {c.process.map(([num,title,desc])=><article key={num} className={styles.step}><span className={styles.num}>{num}</span><div><h3>{title}</h3><p>{desc}</p></div></article>)}
      </section>
      <section className={styles.wrap+" "+styles.bottom} aria-labelledby="marketing-contact">
        <div><h2 id="marketing-contact">{c.closing}</h2><p>{c.closingText}</p></div><Link href="/#pricing" className={styles.button+" "+styles.bottomButton}>{c.pricing}<ArrowUpRight size={16} aria-hidden="true"/></Link>
      </section>
    </main>
    <Footer />
    <OneStepChat />
  </>;
}
