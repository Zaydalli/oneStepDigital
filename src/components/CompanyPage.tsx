"use client";
import Navbar from "./Navbar";
import About from "./About";
import { ServiceStrip } from "./Hero";
import { TrustedBy, ClientIntro, Testimonials } from "./Proof";
import Process from "./Process";
import Footer from "./Footer";
import OneStepChat from "./OneStepChat";
import {useLang} from "@/lib/i18n";

export default function CompanyPage({solutions=false}:{solutions?:boolean}) {
  const {t}=useLang();
  return <>
    <Navbar />
    <main className="studio">
      <div className="bg-ink text-white pt-32 pb-12 sm:pt-40 sm:pb-16">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <p className="text-xs tracking-widest uppercase text-glow">OneStep Digital</p>
          <h1 className="mt-3 text-4xl sm:text-5xl font-semibold">{solutions?t("Solutions","Xalalka"):t("About the Company","Xogta Shirkadda")}</h1>
          {!solutions && <p className="mt-4 max-w-xl leading-relaxed text-slate-200">{t("Graphic designs, videos, Meta advertising and WhatsApp for Somali businesses", "Naqshado, Muuqaallo, Xayeysiis Meta iyo WhatsApp ganacsiyada Soomaaliyeed")}</p>}
        </div>
      </div>
      {solutions?<><About/><Process/></>:<><ServiceStrip/><ClientIntro/><TrustedBy/><Testimonials/></>}
      <div className="py-10 text-center"><a className="rounded-full bg-wa px-6 py-3 text-sm font-semibold text-wa-ink" href={solutions?"/#services":"/#contact"}>{solutions?t("Our Services","Adeegyadeena"):t("Contact Us","Nala soo xiriir")}</a></div>
    </main>
    <Footer/><OneStepChat/>
  </>;
}
