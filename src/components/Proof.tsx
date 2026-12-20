"use client";

// Proof sections: the clients who work with us, and what they said. Testimonials are the clients' own words (Somali); English shows a translation.
import Image from "next/image";
import { useLang } from "@/lib/i18n";


const CLIENTS = [
  { src: "/media/client-binu-khalif.webp", name: "Binu Khalifa Computers", w: 400, h: 260 },
  { src: "/media/client-tigaadsan.webp", name: "Tigaadsan Diagnostics", w: 400, h: 298 },
  { src: "/media/client-deegan.webp", name: "Deegan Computers", w: 400, h: 268 },
];

const QUOTES = [
  { client: "Tigaadsan Diagnostics",
    so: "OneStep Digital waxay Tigaadsan siisay adeegyo tayo sare leh. Kooxdoodu si hufan ayay u shaqaysaa, hal-abuur bay leedahay, waana lagu kalsoonaan karaa. Si fiican ayay u fahmeen shuruudeheenna, mashruucana waxay u fuliyeen iyagoo si weyn ugu fiirsaday tafaasiisha. Aad baanu ugu qanacsannahay natiijada guud.",
    en: "OneStep Digital provided Tigaadsan with high-quality services. Their team works efficiently, is creative, and can be trusted. They understood our requirements well and carried out the project with close attention to detail. We are very satisfied with the overall result." },
  { client: "Deegan Computers",
    so: "OneStep Digital waxay muddo u ahayd Deegan Campany bah-wadaag lagu kalsoon yahay. Kooxdoodu waxay muujisaa waayo-aragnimo ballaaran, hal-abuur iyo faham qoto dheer oo ay u leedahay baahiyaheenna. Waxay si joogto ah u soo bandhigaan shaqo tayo sare leh iyo xalal cusub. Waanu qadarinaynaa wada-shaqaynteena socota iyo xirfadda ay muujiyaan.",
    en: "OneStep Digital has long been a trusted partner of Deegan Company. Their team demonstrates extensive experience, creativity, and a deep understanding of our needs. They consistently deliver high-quality work and innovative solutions. We appreciate our ongoing collaboration and the expertise they demonstrate." },
  { client: "Binu Khalifa Computers",
    so: "Onestep Digital waxay Binu Khalifa Computers siisay adeegyo aad u wanaagsan, Bilooyin badann ayeynu wada shaqaynaynay. Kooxdoodu waa xirfadlayaal hal-abuur leh oo lagu kalsoonaan karo. Waxay leeyihiin waayo-aragnimo & xirfad sare, mar walbana waxay soo saaraan natiijooyin tayo leh. Waanu qadarinaynaa hal-abuurkooda iyo wada-shaqayntooda.",
    en: "Onestep Digital provided Binu Khalifa Computers with excellent services, and we have worked together for a long time. Their team is creative and trustworthy. They have extensive experience and expertise, and consistently produce high-quality results. We appreciate their innovation and partnership." },
];

const H2 = "font-extrabold leading-[0.95] tracking-tight text-[clamp(26px,3vw,38px)] text-ink dark:text-white";

export function TrustedBy() {
  const { t } = useLang();
    return (
    <section className="bg-[#F5F4F0] py-10 lg:py-12 dark:bg-slate-900">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-[0.06em] text-brand dark:text-sky-300">
          {t("Selected Clients", "Macaamiisheena")}
        </p>
        <h2 className="mt-3 max-w-3xl text-[clamp(24px,2.8vw,36px)] font-extrabold leading-none tracking-tight text-ink dark:text-white">
          {t("Businesses We’ve Worked With", "Ganacsiyo aan la shaqaynay")}
        </h2>
        <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-400">
          {t(
            "We’ve provided digital marketing services to businesses in retail, technology, and medical supplies across Somalia and Tanzania.",
            "Waxaan adeegyo suuqgeyn dijitaal ah u qabanay ganacsiyo ka shaqeeya tafaariiqda, tiknoolajiyada iyo agabka caafimaadka ee Soomaaliya iyo Tanzania.",
          )}
        </p>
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
    <section className="bg-[#F2FBF5] py-12 lg:py-12 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <h2 className={H2}>{t("What clients say", "Waxay macaamiishu yiraahdeen")}</h2>
        <p className="mt-4 max-w-xl text-slate-600 dark:text-slate-400">{t("In their own words: businesses we work with every month", "Erayadooda: ganacsiyada aan bil kasta la shaqeyno")}</p>
        <div className="-mx-5 mt-8 flex snap-x snap-mandatory scroll-pl-5 gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 md:mt-10 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0">
          {QUOTES.map(q => (
            <figure key={q.client} className="flex w-[80%] flex-none snap-start flex-col gap-3 rounded-[20px] bg-white p-5 ring-1 ring-wa/20 sm:w-[60%] md:w-auto md:flex-auto md:gap-6 md:p-8 dark:bg-slate-900 dark:ring-0">
              <div role="img" aria-label={t("5 out of 5 stars", "5 xiddigood oo 5 ka mid ah")} className="flex gap-1">
                {[0, 1, 2, 3, 4].map(i => (
                  <svg key={i} aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="#F5B301"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" /></svg>
                ))}
              </div>
              <blockquote lang={lang === "so" ? "so" : "en"} className="text-[15px] font-medium leading-snug text-ink md:text-[15px] dark:text-white">“{lang === "so" ? q.so : q.en}”</blockquote>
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
