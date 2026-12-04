import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { CalendarDays, DollarSign, Eye, LogOut, MousePointerClick, Percent, Target, TriangleAlert } from "lucide-react";
import { isAdmin } from "@/lib/admin-auth";
import { cleanDate, getAdsReport, type AdsReport } from "@/lib/admin-ads";
import { logout } from "./actions";
import CopyPrompt from "./CopyPrompt";
import RefreshButton from "./RefreshButton";

export const dynamic = "force-dynamic";

type Search = Promise<Record<string, string | string[] | undefined>>;

/** Small costs keep their cents: $0.004 instead of $0.00. */
const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: n > 0 && n < 0.1 ? 3 : 2 })}`;
const num = (n: number) => n.toLocaleString("en-US");
const short = (n: number) => (n >= 10_000 ? `${(n / 1000).toFixed(n >= 100_000 ? 0 : 1)}k` : num(n));

/** Today's date in Mogadishu (UTC+3, no daylight saving). */
function today(): string {
  return new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
}
function shift(d: string, days: number): string {
  const t = new Date(`${d}T00:00:00Z`); t.setUTCDate(t.getUTCDate() + days); return t.toISOString().slice(0, 10);
}
const span = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86400_000) + 1;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pretty = (d: string) => `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`;

function ranges(t: string) {
  const first = `${t.slice(0, 7)}-01`, lastPrev = shift(first, -1);
  return [
    { label: "Maanta", from: t, to: t },
    { label: "Shalay", from: shift(t, -1), to: shift(t, -1) },
    { label: "7 maalmood", from: shift(t, -6), to: t },
    { label: "30 maalmood", from: shift(t, -29), to: t },
    { label: "Bishan", from: first, to: t },
    { label: "Bishii hore", from: `${lastPrev.slice(0, 7)}-01`, to: lastPrev },
  ];
}

function href(p: { from?: string; to?: string; campaign?: string }) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) if (v) q.set(k, v);
  const s = q.toString();
  return s ? `/admin?${s}` : "/admin";
}

const chip = (on: boolean) => `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${on
  ? "bg-brand text-white shadow-sm shadow-brand/30"
  : "bg-white text-ink ring-1 ring-slate-200 hover:ring-brand dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700"}`;

export default async function AdminPage({ searchParams }: { searchParams: Search }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const sp = await searchParams;
  const t = today();
  const from = cleanDate(sp.from) || shift(t, -6);
  const to = cleanDate(sp.to) || t;
  const campaign = typeof sp.campaign === "string" ? sp.campaign.trim().slice(0, 80) : "";
  const clients = (process.env.ADMIN_CLIENTS || "Binu Khalifa,Deegan,Tigaadsan").split(",").map(s => s.trim()).filter(Boolean);
  // The same number of days just before, for the ↑/↓ comparison.
  const n = span(from, to);
  const [res, prev] = await Promise.all([
    getAdsReport({ from, to, campaign: campaign || undefined }),
    getAdsReport({ from: shift(from, -n), to: shift(from, -1), campaign: campaign || undefined }),
  ]);
  const prompt = `Report xayeysiiska ${campaign || "dhammaan macaamiisha"} ${from} ilaa ${to} ii diyaari (OneStep Ads).`;
  const sync = res.ok && res.data.last_successful_sync
    ? new Date(res.data.last_successful_sync).toLocaleString("en-GB", { timeZone: "Africa/Mogadishu", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <main className="pb-12">
      <header className="bg-gradient-to-br from-ink to-ink-soft px-4 pb-24 pt-5 text-white sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Image src="/logo-wordmark-dark.webp" alt="OneStep Digital" width={131} height={41} className="h-7 w-auto" priority />
          <form action={logout}>
            <button aria-label="Ka bax" className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">
              <LogOut className="h-4 w-4" /> Ka bax
            </button>
          </form>
        </div>
        <div className="mx-auto mt-6 max-w-6xl">
          <h1 className="text-2xl font-bold sm:text-3xl">{campaign || "Dhammaan macaamiisha"}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/75">
            <span className="flex items-center gap-1"><CalendarDays className="h-4 w-4" />{from === to ? pretty(from) : `${pretty(from)} – ${pretty(to)}`}</span>
            <RefreshButton label={sync ? `Sync ${sync} · Cusboonaysii` : "Cusboonaysii hadda"} />
          </div>
        </div>
      </header>

      <div className="mx-auto -mt-16 max-w-6xl space-y-5 px-4 sm:px-6">
        {res.ok ? <Kpis d={res.data} p={prev.ok ? prev.data : null} days={n} /> : (
          <p role="alert" className="rounded-2xl bg-red-50 p-4 text-red-700 shadow-sm dark:bg-red-950 dark:text-red-300">{res.error}</p>
        )}

        <section className="space-y-3">
          <nav aria-label="Muddada" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {ranges(t).map(r => <Link key={r.label} href={href({ from: r.from, to: r.to, campaign })} className={chip(r.from === from && r.to === to)}>{r.label}</Link>)}
          </nav>
          <nav aria-label="Macmiilka" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {["", ...clients].map(c => (
              <Link key={c || "all"} href={href({ from, to, campaign: c })}
                className={c === campaign ? "shrink-0 rounded-full bg-ink px-3.5 py-1.5 text-sm font-medium text-white dark:bg-glow dark:text-ink" : chip(false)}>{c || "Dhammaan"}</Link>
            ))}
          </nav>
          <details className="group rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-ink dark:text-slate-200">Taariikh ama campaign kale <span className="text-slate-400 group-open:hidden">＋</span></summary>
            <form className="grid grid-cols-2 gap-2 px-4 pb-4 text-sm sm:grid-cols-4" action="/admin">
              <label className="flex flex-col gap-1 text-slate-500">Laga bilaabo<input type="date" name="from" defaultValue={from} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-ink dark:border-slate-700 dark:bg-slate-950 dark:text-white" /></label>
              <label className="flex flex-col gap-1 text-slate-500">Ilaa<input type="date" name="to" defaultValue={to} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-ink dark:border-slate-700 dark:bg-slate-950 dark:text-white" /></label>
              <label className="col-span-2 flex flex-col gap-1 text-slate-500 sm:col-span-1">Campaign<input name="campaign" defaultValue={campaign} placeholder="magaca macmiilka" className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-ink dark:border-slate-700 dark:bg-slate-950 dark:text-white" /></label>
              <button className="col-span-2 self-end rounded-lg bg-brand py-2 font-semibold text-white sm:col-span-1">Muuji</button>
            </form>
          </details>
        </section>

        {res.ok && <Report d={res.data} />}

        <section className="flex flex-col items-start gap-3 rounded-2xl bg-ink p-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">Warbixin buuxda ma rabtaa?</p>
            <p className="text-sm text-white/70">Koobiyee, kadib ku dheji Claude (OneStep Ads).</p>
          </div>
          <CopyPrompt text={prompt} />
        </section>
        <p className="text-center text-xs text-slate-500">Xogta waxaa la cusboonaysiiyaa saacad kasta (Meta wuxuu soo daahiyaa ilaa saacad). Maanta wali waa la xisaabinayaa. Xogtan waa isla tan Claude iyo ChatGPT ay akhriyaan.</p>
      </div>
    </main>
  );
}

function Delta({ now, before, good = "up" }: { now: number | null; before: number | null; good?: "up" | "down" }) {
  if (now == null || before == null || before === 0) return <span className="text-xs text-slate-400">—</span>;
  const pct = ((now - before) / before) * 100;
  if (Math.abs(pct) < 0.5) return <span className="text-xs text-slate-400">≈ isku mid</span>;
  const better = good === "up" ? pct > 0 : pct < 0;
  return <span className={`text-xs font-semibold ${better ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>{pct > 0 ? "↑" : "↓"} {Math.abs(pct).toFixed(0)}%</span>;
}

function mainResult(d: AdsReport) {
  return [...d.results_by_type].sort((a, b) => b.spend - a.spend)[0] || null;
}

function Kpis({ d, p, days }: { d: AdsReport; p: AdsReport | null; days: number }) {
  const r = mainResult(d), pr = p ? p.results_by_type.find(x => x.type === r?.type) || null : null;
  const cards = [
    { icon: DollarSign, label: "Kharash", value: usd(d.totals.spend), delta: <Delta now={d.totals.spend} before={p?.totals.spend ?? null} /> },
    { icon: Target, label: r ? r.label : "Natiijo", value: r ? num(r.results) : "0", sub: r?.cost_per_result != null ? `${usd(r.cost_per_result)} midkiiba` : undefined, delta: <Delta now={r?.results ?? null} before={pr?.results ?? null} /> },
    { icon: MousePointerClick, label: "Clicks", value: num(d.totals.clicks), delta: <Delta now={d.totals.clicks} before={p?.totals.clicks ?? null} /> },
    { icon: Eye, label: "Impressions", value: short(d.totals.impressions), delta: <Delta now={d.totals.impressions} before={p?.totals.impressions ?? null} /> },
    { icon: Percent, label: "CTR", value: d.totals.ctr_percent == null ? "–" : `${d.totals.ctr_percent}%`, delta: <Delta now={d.totals.ctr_percent} before={p?.totals.ctr_percent ?? null} /> },
    { icon: DollarSign, label: "CPC", value: d.totals.clicks ? usd(d.totals.spend / d.totals.clicks) : "–",
      delta: <Delta now={d.totals.clicks ? d.totals.spend / d.totals.clicks : null} before={p?.totals.clicks ? p.totals.spend / p.totals.clicks : null} good="down" /> },
  ];
  return (
    <section aria-label="Tirooyinka guud">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {cards.map(c => (
          <div key={c.label} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-800">
            <div className="flex items-center justify-between">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-mist text-brand dark:bg-slate-800 dark:text-glow"><c.icon className="h-4 w-4" /></span>
              {c.delta}
            </div>
            <p className="mt-3 truncate text-xs font-medium text-slate-500">{c.label}</p>
            <p className="text-2xl font-bold tracking-tight text-ink dark:text-white">{c.value}</p>
            {c.sub && <p className="text-xs text-slate-500">{c.sub}</p>}
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">↑↓ marka loo eego {days} maalmood ee ka horreeyay.</p>
    </section>
  );
}

function Report({ d }: { d: AdsReport }) {
  const max = Math.max(...d.daily.map(x => x.spend), 0.01);
  const camps = [...d.campaigns].sort((a, b) => b.spend - a.spend);
  const total = d.totals.spend || 1;
  const warn = camps.filter(c => c.spend >= 2 && c.clicks === 0);
  const box = "rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 sm:p-5 dark:bg-slate-900 dark:ring-slate-800";
  const step = Math.ceil(d.daily.length / 10); // at most ~10 day labels under the chart

  return (
    <>
      {warn.length > 0 && (
        <section role="alert" className="flex gap-3 rounded-2xl bg-sun/20 p-4 text-sm text-ink ring-1 ring-sun dark:text-slate-100">
          <TriangleAlert className="h-5 w-5 shrink-0 text-amber-600" />
          <p><b>Lacag ayay ku baxday, click-na ma helin:</b> {warn.map(c => `${c.campaign} (${usd(c.spend)})`).join(", ")}</p>
        </section>
      )}

      {d.results_by_type.length > 1 && (
        <section className={box}>
          <h2 className="mb-3 font-semibold text-ink dark:text-white">Natiijooyinka nooc kasta</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {d.results_by_type.map(r => (
              <div key={r.type} className="rounded-xl bg-mist p-3 dark:bg-slate-800">
                <p className="text-xs text-slate-500">{r.label}</p>
                <p className="text-lg font-bold text-ink dark:text-white">{num(r.results)}</p>
                <p className="text-xs text-slate-500">{usd(r.spend)}{r.cost_per_result != null && ` · ${usd(r.cost_per_result)} midkiiba`}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {d.daily.length > 0 && (
        <section className={box}>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-semibold text-ink dark:text-white">Kharashka maalin walba</h2>
            <span className="text-xs text-slate-500">ugu badnaa {usd(max)}</span>
          </div>
          <div className="flex h-44 items-end gap-1.5">
            {d.daily.map(x => (
              <div key={x.date} className="group relative flex h-full flex-1 flex-col items-center justify-end"
                title={`${pretty(x.date)}: ${usd(x.spend)} · ${num(x.clicks)} clicks${x.partial ? " (wali waa la xisaabinayaa)" : ""}`}>
                {d.daily.length <= 14 && <span className="mb-1 text-[10px] font-medium text-slate-500">{x.spend >= 10 ? Math.round(x.spend) : x.spend.toFixed(1)}</span>}
                <div className={`w-full rounded-md transition ${x.partial ? "bg-glow/50 [background-image:repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(255,255,255,.4)_4px,rgba(255,255,255,.4)_8px)]" : x.spend === max ? "bg-brand" : "bg-brand/70 group-hover:bg-brand"}`}
                  style={{ height: `${Math.max(2, (x.spend / max) * 100)}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-1.5">
            {d.daily.map((x, i) => <span key={x.date} className="flex-1 text-center text-[10px] text-slate-500">{i % step === 0 ? pretty(x.date).split(" ")[0] : ""}</span>)}
          </div>
          {d.daily.some(x => x.partial) && <p className="mt-2 text-xs text-slate-500">▨ Maanta: wali waa la xisaabinayaa</p>}
        </section>
      )}

      <section className={box}>
        <h2 className="mb-3 font-semibold text-ink dark:text-white">Campaigns <span className="text-slate-400">({camps.length})</span></h2>
        {camps.length === 0 ? <p className="text-sm text-slate-500">Xog lama helin muddadan.</p> : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {camps.map(c => (
              <li key={`${c.ad_account}-${c.campaign}`} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="line-clamp-2 font-medium text-ink dark:text-white">{c.campaign}</p>
                    <p className="text-xs text-slate-500">{c.account_name || c.ad_account}{c.includes_today && " · socda"}</p>
                  </div>
                  <p className="shrink-0 text-right text-lg font-bold text-ink dark:text-white">{usd(c.spend)}</p>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist dark:bg-slate-800">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(2, (c.spend / total) * 100)}%` }} />
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-xs sm:grid-cols-6">
                  <Stat k={c.result_label.split(" (")[0]} v={num(c.results)} strong />
                  <Stat k="Midkiiba" v={c.cost_per_result == null ? "–" : usd(c.cost_per_result)} strong />
                  <Stat k="CTR" v={c.ctr_percent == null ? "–" : `${c.ctr_percent}%`} />
                  <Stat k="Clicks" v={num(c.clicks)} />
                  <Stat k="Impressions" v={short(c.impressions)} />
                  <Stat k="CPC" v={c.cpc == null ? "–" : usd(c.cpc)} />
                </dl>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function Stat({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="rounded-lg bg-mist/70 px-2 py-1.5 dark:bg-slate-800/70">
      <dt className="truncate text-slate-500">{k}</dt>
      <dd className={`${strong ? "font-bold text-ink dark:text-white" : "font-medium text-body dark:text-slate-200"}`}>{v}</dd>
    </div>
  );
}
