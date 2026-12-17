"use client";

// Proof sections: our own team at work (stills from the showreel), the clients who work with us,
// and what they said. Testimonials are the clients' own words (Somali); English shows a translation.
import Image from "next/image";
import { bi, useLang } from "@/lib/i18n";

const SHOTS = [
  { src: "/media/team-filming.webp", alt: bi("OneStep crew member filming outdoors with a camera on a tripod", "Shaqaale OneStep ah oo bannaanka ku duubaya kamarad"), title: bi("Video Filming", "Duubis") },
  { src: "/media/team-editing.webp", alt: bi("OneStep editor cutting a video on a laptop", "Tifaftire OneStep ah oo laptop ku tafatiraya muuqaal"), title: bi("Professional Designs & AI-Generated Videos", "Naqshado & Muuqaallo AI") },
  { src: "/media/team-presenting.webp", alt: bi("Presenter speaking to camera with a microphone", "Soo-bandhige makarafoon haysta oo kamaradda la hadlaya"), title: bi("Social Media Management & Meta Ads", "Social Media Management & Meta ads") },
];

const CLIENTS = [
  { src: "/media/client-binu-khalif.webp", name: "Binu Khalif Computers", w: 400, h: 260 },
  { src: "/media/client-tigaadsan.webp", name: "Tigaadsan Diagnostics", w: 400, h: 298 },
  { src: "/media/client-deegan.webp", name: "Deegan Computers", w: 400, h: 268 },
];

const QUOTES = [
  { client: "Tigaadsan Diagnostics",
    so: "Boggayaga Facebook ayaa hadda si joogto ah uga muuqda qoraallo iyo muuqaallo cusub, macaamiishuna WhatsApp ayay noogu soo xiriiraan iyagoo dalbanaya alaabtii ay arkeen.",
    en: "Our Facebook page now shows new posts and videos regularly, and customers contact us on WhatsApp to order the products they saw." },
  { client: "Deegan Computers",
    so: "Videos tayo leh iyo xayeysiisyo wax-ku-ool ah ayaa noo keenay macaamiil cusub.",
    en: "Quality videos and effective ads have brought us new customers." },
  { client: "Binu Khalif Computers",
    so: "Waxay noo qorsheeyaan qoraallada bisha, alaabtayaduna online si qurux badan ayay uga muuqataa.",
    en: "They plan our posts for the month, and our products look great online." },
];

const H2 = "font-extrabold leading-[0.95] tracking-tight text-[clamp(36px,6vw,80px)] text-ink dark:text-white";

export function BehindTheWork() {
  const { t, pick } = useLang();
  return (
    <section id="work" className="scroll-mt-24 bg-white py-16 lg:py-28 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className={H2}>{t("Behind the work", "Shaqada gadaasheeda")}</h2>
          <p className="max-w-sm text-slate-600 dark:text-slate-400">{t("Every video, poster and post is made by our own team in Mogadishu: we film at your business, edit in our studio and present your products on camera", "Muuqaal kasta, poster kasta iyo qoraal kasta waxaa sameeya kooxdayada Muqdisho: waxaan ku duubnaa goobtaada, ku tafatirnaa xafiiskayaga, alaabtaadana kamaradda ayaan ku soo bandhignaa")}</p>
        </div>
        <div className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0">
          {SHOTS.map(s => (
            <figure key={s.src} className="w-[72%] flex-none snap-start sm:w-auto">
              <Image src={s.src} alt={pick(s.alt)} width={800} height={1000} sizes="(max-width: 640px) 72vw, 33vw" loading="lazy"
                className="aspect-[4/5] w-full rounded-2xl bg-slate-200 object-cover dark:bg-slate-800" />
              <figcaption className="mt-3.5 text-[15px] font-bold text-ink dark:text-white">{pick(s.title)}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrustedBy() {
  const { t } = useLang();
    return (
    <section className="bg-[#F5F4F0] py-14 lg:py-24 dark:bg-slate-900">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-[0.06em] text-brand dark:text-sky-300">Trusted by</p>
        <h2 className="mt-3 max-w-3xl text-[clamp(32px,5vw,64px)] font-extrabold leading-none tracking-tight text-ink dark:text-white">
          {t("100+ businesses grow with OneStep", "100+ ganacsi ayaa la koraya OneStep")}
        </h2>
        <p className="mt-4 max-w-xl text-slate-600 dark:text-slate-400">{t("Shops, clinics and companies in Mogadishu and Dar es Salaam trust us with their social media every month", "Dukaamo, xarumo caafimaad iyo shirkado ku yaal Muqdisho iyo Dar es Salaam ayaa bil kasta noogu aaminay barahooda bulshada")}</p>
      </div>
      {/* Laptops: the three logos once, still. Phones: they slide (two copies, so the loop has no gap). */}
      <ul className="mx-auto mt-12 hidden max-w-6xl items-center justify-center gap-24 px-8 md:flex" aria-label={t("Clients", "Macaamiisha")}>
        {CLIENTS.map(c => <li key={c.name}><Image src={c.src} alt={c.name} width={c.w} height={c.h} className="h-24 w-auto dark:rounded-xl dark:bg-white dark:p-2" /></li>)}
      </ul>
      <div className="mt-10 overflow-hidden md:hidden">
        <ul className="logo-strip flex w-max" aria-label={t("Clients", "Macaamiisha")}>
          {[...CLIENTS, ...CLIENTS].map((c, i) => (
            <li key={i} aria-hidden={i >= CLIENTS.length} className="flex-none pr-16">
              <Image src={c.src} alt={i < CLIENTS.length ? c.name : ""} width={c.w} height={c.h} className="h-16 w-auto dark:rounded-xl dark:bg-white dark:p-2" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Testimonials() {
  const { t, lang } = useLang();
  return (
    <section className="bg-white py-16 lg:py-28 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <h2 className={H2}>{t("What clients say", "Waxay macaamiishu yiraahdeen")}</h2>
        <p className="mt-4 max-w-xl text-slate-600 dark:text-slate-400">{t("In their own words: businesses we work with every month", "Erayadooda: ganacsiyada aan bil kasta la shaqeyno")}</p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {QUOTES.map(q => (
            <figure key={q.client} className="flex flex-col gap-6 rounded-[20px] bg-slate-100 p-8 dark:bg-slate-900">
              <div role="img" aria-label={t("5 out of 5 stars", "5 xiddigood oo 5 ka mid ah")} className="flex gap-1">
                {[0, 1, 2, 3, 4].map(i => (
                  <svg key={i} aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="#F5B301"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" /></svg>
                ))}
              </div>
              <blockquote lang={lang === "so" ? "so" : "en"} className="text-lg font-medium leading-snug text-ink dark:text-white">“{lang === "so" ? q.so : q.en}”</blockquote>
              <figcaption className="mt-auto text-[15px] font-semibold text-slate-600 dark:text-slate-400">
                — {q.client}{lang === "en" && <span className="block text-xs font-normal text-slate-500">Translated from Somali</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
