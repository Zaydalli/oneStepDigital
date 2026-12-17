"use client";

// Hero: our own showreel playing behind the headline (dark overlay keeps the text readable).
// Speed: the poster (a 15-30 KB still) is painted by CSS straight away; the video (1.2-1.5 MB, no audio)
// is attached only after the page has loaded, and never on Data Saver, 2G or for reduced-motion visitors.
import { useEffect, useRef } from "react";
import { ArrowRight, Check } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { bi, useLang } from "@/lib/i18n";

const waLink = (text: string) => `https://wa.me/252615894875?text=${encodeURIComponent(text)}`;

type Conn = { saveData?: boolean; effectiveType?: string };
const PROOF = [bi("Packages tailored to your needs", "Xirmooyin ku saleysan baahidaada"), bi("Modern marketing", "Suuqgeyn casri ah"), bi("Monthly reporting", "Warbixin bille ah")];

export default function Hero() {
  const { t, lang, pick } = useLang();
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const conn = (navigator as Navigator & { connection?: Conn }).connection;
    const slow = conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? "");
    if (slow || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = () => {
      v.src = window.matchMedia("(max-width: 767px)").matches ? "/media/hero-tall.mp4" : "/media/hero-wide.mp4";
      v.play().catch(() => {});
    };
    if (document.readyState === "complete") start();
    else { window.addEventListener("load", start, { once: true }); return () => window.removeEventListener("load", start); }
  }, []);

  // Both lines end at the same point: the second line is scaled by the measured width ratio for each language.
  const line1 = t("Stop Losing Customers", "Jooji Luminta Macaamiisha");
  const line2 = t("Grow Your Business .. Increase Your Sales", "Kobci Ganacsiga .. Kordhi Iibka");

  return (
    <section id="home" className="hero-poster relative flex min-h-[600px] items-center overflow-hidden bg-ink text-white max-md:min-h-0 lg:min-h-[min(760px,100svh)]">
      <video ref={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-ink/60" />

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-12 pt-28 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20 lg:pt-36">
        <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/40 py-1.5 pl-2 pr-4 text-sm font-semibold sm:text-[15px]">
          <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full bg-glow/25"><span className="h-2 w-2 rounded-full bg-glow" /></span>
          Digital marketing studio · <span className="text-flame-soft">{t("Mogadishu", "Muqdisho")}</span>
        </p>

        <h1 className={`whitespace-nowrap font-extrabold leading-[0.95] tracking-[-0.025em] ${lang === "so" ? "text-[clamp(27px,6.6vw,80px)]" : "text-[clamp(29px,7.8vw,95px)]"}`}>
          <span className="block">{line1}</span>
          <span className={`block text-flame-soft ${lang === "so" ? "text-[0.899em]" : "text-[0.589em]"}`}>{line2}</span>
        </h1>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-7 sm:mt-10">
          <p className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            {t("We manage your social media, film engaging videos, design promotional posters, plan successful advertising campaigns, and build a website or app tailored to your business",
              "Waxaan kuu maamuleynaa barahaaga bulshada, kuu duubeynaa muuqaallo qurux badan, kuu naqshadeeneynaa posters, kuu qorsheeneynaa olole xayeysiis oo guuleysta, kuuna dhiseynaa Website ama App ugaar ah ganacsigaaga")}
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a href={waLink(t("Hi OneStep, I would like to know more about your packages.", "Salaan OneStep, waxaan rabaa inaan wax ka ogaado xirmooyinkiinna."))} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-flame px-6 py-3.5 text-[15px] font-bold text-ink transition hover:bg-flame-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink">
              <WhatsAppIcon size={19} /> {t("Chat with Us on WhatsApp", "Nagala hadal WhatsApp-ka")}
            </a>
            <a href="#pricing"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border-[1.5px] border-white/70 px-6 py-3.5 text-[15px] font-semibold transition hover:bg-white hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
              {t("View Packages", "Eeg xirmooyinka")} <ArrowRight size={16} />
            </a>
          </div>
        </div>
        <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-200">
          {PROOF.map(p => <li key={p.en} className="flex items-center gap-1.5"><Check size={15} strokeWidth={3} className="text-flame-soft" />{pick(p)}</li>)}
        </ul>
      </div>
    </section>
  );
}

/** The black strip under the hero: what we do, in a few words, scrolling right to left. */
export function ServiceStrip() {
  const { t } = useLang();
  const words = [t("Professional Designs & AI-Generated Videos", "Naqshado & Muuqaallo AI"), t("Video Filming", "Duubis"), t("Social Media Management & Meta Ads", "Social Media Management & Meta ads"), t("Websites & Apps", "Website & Apps")];
  // Two identical copies side by side; the track moves by half its width, so the loop is seamless.
  const copy = (hidden: boolean) => (
    <p aria-hidden={hidden || undefined} className="font-display flex shrink-0 items-center whitespace-nowrap text-[clamp(20px,2.4vw,32px)] font-bold">
      {words.map(w => (
        <span key={w} className="flex items-center">{w}<span aria-hidden="true" className="px-6 text-flame">·</span></span>
      ))}
    </p>
  );
  return (
    <div className="service-strip overflow-hidden border-t border-white/10 bg-ink py-5 text-white" aria-label={t("Our services", "Adeegyadeena")}>
      <div className="service-strip-track flex w-max">
        {copy(false)}
        {copy(true)}
      </div>
    </div>
  );
}
