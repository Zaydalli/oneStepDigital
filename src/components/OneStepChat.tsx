"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, Facebook, Instagram, Mail, Send, X } from "lucide-react";
import { ASK_EVENT } from "@/lib/ask";
import { handoffUrl, welcome, welcomeEn } from "@/lib/chat";
import { useLang } from "@/lib/i18n";
import WhatsAppIcon from "@/components/WhatsAppIcon";

export default function OneStepChat() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", text: welcome }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);
  const [storage, setStorage] = useState("");
  const toggle = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const chat = useRef<HTMLElement>(null);
  const [pending, setPending] = useState<string[]>([]);
  // Phones: move focus into the chat without popping the keyboard up; it opens when the visitor taps the field.
  useEffect(() => { if (!open) return; if (touch()) chat.current?.focus({ preventScroll: true }); else field.current?.focus(); }, [open]);
  // iPhone Safari keeps the page the same height when the keyboard opens, so a chat pinned to the bottom
  // slides under the keyboard and its header leaves the screen. While the keyboard is up, fit the chat to the visible area.
  const [fit, setFit] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!open || !vv) return;
    const update = () => setFit(window.innerWidth < 640 && vv.height * vv.scale < window.innerHeight - 80
      ? { top: Math.round(vv.offsetTop) + 12, height: Math.round(vv.height) - 24 } : null);
    update();
    vv.addEventListener("resize", update); vv.addEventListener("scroll", update);
    return () => { vv.removeEventListener("resize", update); vv.removeEventListener("scroll", update); setFit(null); };
  }, [open]);
  // Approved quotes waiting for this visitor (shown as a badge until the chat is opened).
  useEffect(() => { fetch("/api/chat", { cache: "no-store" }).then(r => r.json()).then(d => { if (Array.isArray(d.messages) && d.messages.length) setPending(d.messages); }).catch(() => {}); }, []);
  useEffect(() => { if (open && pending.length) { setMessages(previous => [...previous, ...pending.map(text => ({ role: "assistant", text }))]); setPending([]); } }, [open, pending]);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages, busy]);
  function close() { setOpen(false); setTimeout(() => toggle.current?.focus(), 0); }
  // "Hel qiimo" / "Weydii kaaliyaha" buttons elsewhere on the page open the chat with a ready question.
  const sendRef = useRef<typeof send>(null!);
  // The greeting (always the first message) follows the site language.
  useEffect(() => { setMessages(previous => [{ role: "assistant", text: lang === "so" ? welcome : welcomeEn }, ...previous.slice(1)]); }, [lang]);
  useEffect(() => {
    const onAsk = (e: Event) => { const text = (e as CustomEvent<string>).detail; setPanel(false); setOpen(true); if (text) setTimeout(() => sendRef.current(undefined, text), 60); };
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, []);
  async function send(event?: FormEvent, preset?: string) {
    event?.preventDefault(); const message = (preset ?? input).trim(); if (!message || busy) return;
    setInput(""); setMessages(previous => [...previous.slice(-18), { role: "user", text: message }]); setBusy(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, consent, history: messages.slice(1).slice(-6).map(m => ({ role: m.role, text: m.text })) }), signal: AbortSignal.timeout(25000) });
      const data = await response.json();
      setStorage(data.storage === "saved" ? t("Message saved (30 days).", "Farriinta waa la kaydiyey (30 maalmood).") : consent ? t("Saving failed; please contact the team on WhatsApp.", "Kaydintu ma guulaysan; kooxda WhatsApp kala xiriir.") : "");
      setMessages(previous => [...previous, { role: "assistant", text: typeof data.reply === "string" ? data.reply : t("Please contact us on WhatsApp.", "Fadlan WhatsApp noogala xiriir.") }]);
    } catch { setMessages(previous => [...previous, { role: "assistant", text: t("Connection lost. Try again or contact us on WhatsApp.", "Xiriirka ayaa go'ay. Mar kale isku day ama WhatsApp noogala xiriir.") }]); }
    finally { setBusy(false); if (!touch()) field.current?.focus(); }
  }
  sendRef.current = send;
  return <div className="fixed bottom-3 right-3 z-50 flex flex-col items-end sm:bottom-6 sm:right-6" style={fit ? { top: fit.top, bottom: "auto" } : undefined} onKeyDown={event => { if (event.key === "Escape" && panel) { setPanel(false); toggle.current?.focus(); } }}>
    {open && <section ref={chat} tabIndex={-1} id="onestep-chat" role="dialog" aria-labelledby="chat-title" style={fit ? { height: fit.height } : undefined} onKeyDown={event => { if (event.key === "Escape") close(); }} className="flex h-[min(30rem,calc(100dvh-1.5rem))] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl focus:outline-none sm:mb-3 sm:h-[min(640px,calc(100dvh-8rem))] dark:border-slate-700 dark:bg-slate-900 dark:text-white">
      <header className="flex items-center justify-between bg-slate-950 py-1.5 pl-4 pr-2 text-white sm:py-2"><div><h2 id="chat-title" className="font-semibold">OneStep Digital</h2><p className="text-xs text-slate-300">{t("Services assistant", "Kaaliyaha adeegyada")}</p></div><button aria-label={t("Close chat", "Xir chat-ka")} onClick={close} className="rounded p-2 hover:bg-slate-800"><X size={20} /></button></header>
      <div ref={log} role="log" aria-live="polite" aria-relevant="additions" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 text-sm">
        {messages.map((message, index) => <p key={index} className={`whitespace-pre-wrap rounded-xl p-3 ${message.role === "user" ? "ml-8 bg-blue-600 text-white" : "mr-4 bg-slate-100 dark:bg-slate-800"}`}><span className="sr-only">{message.role === "user" ? t("You: ", "Adiga: ") : "OneStep: "}</span>{message.text}</p>)}
        {busy && <p role="status">{t("Preparing a reply…", "Jawaab ayaa la diyaarinayaa…")}</p>}
      </div>
      <div className="flex flex-wrap gap-2 border-t border-slate-200 px-3 pt-2 dark:border-slate-700">{[t("Services", "Adeegyada"), t("Prices", "Qiimaha"), t("Talk to a person", "La hadal qof")].map(text => <button key={text} type="button" disabled={busy} onClick={() => send(undefined, text)} className="rounded-full border border-slate-300 px-3 py-1 text-xs disabled:opacity-40 dark:border-slate-600">{text}</button>)}</div>
      <label className="flex items-center gap-2 px-3 pt-2 text-[11px] text-slate-500 dark:text-slate-400"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /> {t("Save this chat so the team can help you", "Kaydi sheekadan si kooxdu kuu caawiso")}</label>
      {storage && <p role="status" className="px-3 text-[11px] text-slate-500 dark:text-slate-400">{storage}</p>}
      <form onSubmit={send} className="flex gap-2 p-3"><input ref={field} aria-label={t("Your message", "Farriintaada")} value={input} onChange={event => setInput(event.target.value)} maxLength={1000} placeholder={t("Type your question…", "Qor su'aashaada…")} className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-600" /><button disabled={busy || !input.trim()} aria-label={t("Send question", "Dir su'aasha")} className="rounded-lg bg-blue-600 p-3 text-white disabled:opacity-40"><Send size={18} /></button></form>
      <p className="px-3 pb-2 text-[10px] text-slate-500 sm:py-1.5 sm:text-[11px]">{t("Confirm answers about prices or agreements with the team.", "Jawaabaha xaqiiji marka ay khuseeyaan qiime ama heshiis.")} <a className="underline" href="/privacy-policy">{t("Privacy", "Asturnaanta")}</a></p>
    </section>}
    {panel && !open && <div id="onestep-contact" className="mb-2 w-[min(18rem,calc(100vw-1.5rem))] origin-bottom-right animate-[fadeUp_.16s_ease-out_both] rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
      <a href={handoffUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-wa px-3 py-3 text-wa-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink">
        <WhatsAppIcon /><span className="leading-tight"><b className="block">WhatsApp</b><span className="text-xs tabular-nums">+252 615 894875</span></span>
      </a>
      <button type="button" onClick={() => { setPanel(false); setOpen(true); }} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-ink hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-glow dark:text-white dark:hover:bg-slate-800">
        <Bot size={22} className="text-brand" /><span className="leading-tight"><b className="block">{t("AI assistant", "Kaaliyaha AI")}</b><span className="text-xs text-slate-500 dark:text-slate-400">{t("Prices and questions, instantly", "Qiimaha iyo su\u2019aalaha, isla markiiba")}</span></span>
      </button>
      <div className="mt-1 flex items-center justify-around border-t border-slate-100 pt-2 dark:border-slate-800">
        {contacts.filter(c => !c.href.startsWith("https://wa.me")).map(c => <a key={c.label} href={c.href} target={c.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" aria-label={c.label} title={c.label}
          className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-glow dark:text-slate-300 dark:hover:bg-slate-800">{c.icon}</a>)}
      </div>
    </div>}
    <button ref={toggle} type="button" aria-expanded={open || panel} aria-controls={open ? "onestep-chat" : "onestep-contact"} aria-label={open ? t("Close chat", "Xir chat-ka") : panel ? t("Close", "Xir") : t("Contact us", "Nala hadal")}
      onClick={() => { if (open) close(); else setPanel(p => !p); }}
      className={`relative h-12 items-center gap-2 rounded-full bg-ink ${open ? "hidden sm:flex" : "flex"} max-sm:w-12 justify-center sm:pl-1.5 sm:pr-4 text-white shadow-xl shadow-slate-900/25 ring-1 ring-white/10 transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-glow dark:bg-white dark:text-ink`} >
      {open || panel
        ? <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 dark:bg-slate-200"><X size={18} /></span>
        : <span className="flex sm:-space-x-2" aria-hidden="true">
            <span className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-wa text-wa-ink ring-2 ring-ink dark:ring-white [&_svg]:h-5 [&_svg]:w-5"><WhatsAppIcon /></span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white ring-2 ring-ink dark:ring-white"><Bot size={17} /></span>
          </span>}
      <span className="hidden sm:block font-display text-sm font-bold">{open || panel ? t("Close", "Xir") : t("Contact us", "Nala hadal")}</span>
      {!open && pending.length > 0 && <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-xs font-bold text-white dark:border-slate-900" aria-label={t("Your quote is ready", "Qiimahaagii waa diyaar")}>{pending.length}</span>}
    </button>
  </div>;
}

/** Touch screens (phones, tablets): no automatic focus on the text field, so the keyboard stays down until tapped. */
const touch = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

const TikTokIcon = () => <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M9 0h1.98c.144.715.54 1.617 1.235 2.512C12.895 3.389 13.797 4 15 4v2c-1.753 0-3.07-.814-4-1.829V11a5 5 0 1 1-5-5v2a3 3 0 1 0 3 3z"/></svg>;
const contacts = [
  { label: "Email: info@onestepdigital.co", href: "mailto:info@onestepdigital.co", color: "bg-slate-700", icon: <Mail size={20} /> },
  { label: "TikTok", href: "https://www.tiktok.com/@onestepdigital.co", color: "bg-black", icon: <TikTokIcon /> },
  { label: "Instagram", href: "https://www.instagram.com/onestepdigital.co", color: "bg-gradient-to-br from-fuchsia-600 via-pink-500 to-amber-400", icon: <Instagram size={20} /> },
  { label: "Facebook", href: "https://www.facebook.com/share/1EmiJsmLUa/", color: "bg-[#1877F2]", icon: <Facebook size={20} /> },
  { label: "WhatsApp: +252615894875", href: handoffUrl, color: "bg-wa", icon: <WhatsAppIcon /> },
];
