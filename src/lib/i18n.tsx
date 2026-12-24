"use client";

// Two languages: English (default) and Somali. The choice is kept in localStorage and on <html lang>.
// Usage: const { t, lang } = useLang(); t("Monthly packages", "Xirmooyinka bishii")
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { socialMarketingLanguage, socialMarketingRoutes } from "@/lib/social-marketing-routes";

export type Lang = "en" | "so";
/** A text in both languages. */
export type Bi = { en: string; so: string };
export const bi = (en: string, so: string): Bi => ({ en, so });

const KEY = "onestep-lang";
type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (en: string, so: string) => string; pick: (b: Bi) => string };
const LangContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: en => en, pick: b => b.en });

export function LangProvider({ children }: { children: ReactNode }) {
  const [savedLang, setLangState] = useState<Lang>("en");
  const routeLang = socialMarketingLanguage(usePathname());
  const lang = routeLang ?? savedLang;
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    if (saved === "so" || saved === "en") setLangState(saved);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    if (!routeLang) return;
    setLangState(routeLang);
    try { localStorage.setItem(KEY, routeLang); } catch {}
  }, [routeLang]);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(KEY, l); } catch {}
  }, []);
  const t = useCallback((en: string, so: string) => (lang === "so" ? so : en), [lang]);
  const pick = useCallback((b: Bi) => b[lang], [lang]);
  return <LangContext.Provider value={{ lang, setLang, t, pick }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** EN | SO switch used in the navbar. */
export function LangToggle({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  const { lang, setLang } = useLang();
  const isMarketingPage = socialMarketingLanguage(usePathname()) !== null;
  const style = (l: Lang) => `rounded-full px-2.5 py-1 uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-glow ${lang === l ? (onDark ? "bg-white text-ink" : "bg-white text-ink shadow-sm dark:bg-slate-600 dark:text-white") : (onDark ? "text-white/80 hover:text-white" : "text-slate-500 dark:text-slate-400 hover:text-ink dark:hover:text-white")}`;
  return (
    <div role="group" aria-label="Language / Luqadda" className={`inline-flex items-center rounded-full p-0.5 text-xs font-bold ${onDark ? "border border-white/35" : "bg-slate-100 dark:bg-slate-800"} ${className}`}>
      {(["en", "so"] as const).map(l => isMarketingPage ? (
        <Link key={l} href={socialMarketingRoutes[l]} hrefLang={l} aria-current={lang === l ? "page" : undefined} className={style(l)}>{l}</Link>
      ) : (
        <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} className={style(l)}>{l}</button>
      ))}
    </div>
  );
}
