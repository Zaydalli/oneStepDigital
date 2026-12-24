"use client";

import { useLang } from "@/lib/i18n";

export default function Contact() {
  const { t } = useLang();
  return (
    <section id="contact" aria-labelledby="contact-heading" className="bg-ink text-white">
      <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
        <h2 id="contact-heading">
          {t("Ready to grow?", "Diyaar ma u tahay koboc?")}
          <span className="block text-[#FFD43C]">{t("Let's talk.", "Aan wada hadalno.")}</span>
        </h2>
        <a href="https://wa.me/252615894875" target="_blank" rel="noopener noreferrer"
          className="mt-12 inline-flex min-h-14 items-center justify-center rounded-full bg-wa px-7 py-4 font-bold text-wa-ink hover:brightness-105 sm:px-9">
          WhatsApp +252 615 894875
        </a>
        <a className="mt-5 block w-fit underline underline-offset-4 hover:text-glow" href="mailto:info@onestepdigital.co">
          info@onestepdigital.co
        </a>
        <p className="mt-5 text-base text-slate-400">{t("Mogadishu, Somalia", "Muqdisho, Soomaaliya")}</p>
      </div>
    </section>
  );
}
