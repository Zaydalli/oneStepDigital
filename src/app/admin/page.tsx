import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { cleanDate, getAdsReport, type AdsReport } from "@/lib/admin-ads";
import { logout } from "./actions";
import CopyPrompt from "./CopyPrompt";

export const dynamic = "force-dynamic";

type Search = Promise<Record<string, string | string[] | undefined>>;

const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const num = (n: number) => n.toLocaleString("en-US");

/** Today's date in Mogadishu (UTC+3, no daylight saving). */
function today(): string {
  return new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
}
function shift(d: string, days: number): string {
  const t = new Date(`${d}T00:00:00Z`); t.setUTCDate(t.getUTCDate() + days); return t.toISOString().slice(0, 10);
}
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

export default async function AdminPage({ searchParams }: { searchParams: Search }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const sp = await searchParams;
  const t = today();
  const from = cleanDate(sp.from) || shift(t, -6);
  const to = cleanDate(sp.to) || t;
  const campaign = typeof sp.campaign === "string" ? sp.campaign.trim().slice(0, 80) : "";
  const clients = (process.env.ADMIN_CLIENTS || "Binu Khalifa,Deegan,Tigaadsan").split(",").map(s => s.trim()).filter(Boolean);
  const res = await getAdsReport({ from, to, campaign: campaign || undefined });
  const prompt = `Report xayeysiiska ${campaign || "dhammaan macaamiisha"} ${from} ilaa ${to} ii diyaari (OneStep Ads).`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink dark:text-white">Xayeysiisyada Meta</h1>
          <p className="text-sm text-slate-500">
            {from === to ? from : `${from} → ${to}`}{campaign && ` · ${campaign}`}
            {res.ok && res.data.last_successful_sync && ` · Sync: ${new Date(res.data.last_successful_sync).toLocaleString("en-GB", { timeZone: "Africa/Mogadishu", dateStyle: "short", timeStyle: "short" })}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CopyPrompt text={prompt} />
          <form action={logout}><button className="rounded-xl border border-slate-300 px-4 py-2 text-sm dark:border-slate-700">Ka bax</button></form>
        </div>
      </header>

      <nav aria-label="Muddada" className="mb-3 flex flex-wrap gap-2">
        {ranges(t).map(r => {
          const on = r.from === from && r.to === to;
          return <Link key={r.label} href={href({ from: r.from, to: r.to, campaign })}
            className={`rounded-full px-3 py-1.5 text-sm ${on ? "bg-brand text-white" : "bg-white text-ink dark:bg-slate-900 dark:text-slate-200"}`}>{r.label}</Link>;
        })}
      </nav>
      <nav aria-label="Macmiilka" className="mb-4 flex flex-wrap gap-2">
        {["", ...clients].map(c => (
          <Link key={c || "all"} href={href({ from, to, campaign: c })}
            className={`rounded-full px-3 py-1.5 text-sm ${c === campaign ? "bg-ink text-white dark:bg-glow dark:text-ink" : "bg-white text-ink dark:bg-slate-900 dark:text-slate-200"}`}>{c || "Dhammaan"}</Link>
        ))}
      </nav>
      <form className="mb-6 flex flex-wrap items-end gap-2 text-sm" action="/admin">
        <label className="flex flex-col">Laga bilaabo<input type="date" name="from" defaultValue={from} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900" /></label>
        <label className="flex flex-col">Ilaa<input type="date" name="to" defaultValue={to} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900" /></label>
        <label className="flex flex-col">Campaign<input name="campaign" defaultValue={campaign} placeholder="magaca macmiilka" className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900" /></label>
        <button className="rounded-lg bg-brand px-4 py-2 font-semibold text-white">Muuji</button>
      </form>

      {res.ok ? <Report d={res.data} /> : <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700 dark:bg-red-950 dark:text-red-300">{res.error}</p>}
    </main>
  );
}

function Report({ d }: { d: AdsReport }) {
  const cards = [
    { label: "Kharash", value: usd(d.totals.spend) },
    { label: "Impressions", value: num(d.totals.impressions) },
    { label: "Clicks", value: num(d.totals.clicks) },
    { label: "CTR", value: d.totals.ctr_percent == null ? "–" : `${d.totals.ctr_percent}%` },
  ];
  const max = Math.max(...d.daily.map(x => x.spend), 0.01);
  const camps = [...d.campaigns].sort((a, b) => b.spend - a.spend);
  const warn = camps.filter(c => c.spend >= 2 && c.clicks === 0);
  const box = "rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900";

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(c => <div key={c.label} className={box}><p className="text-xs uppercase tracking-wide text-slate-500">{c.label}</p><p className="mt-1 text-2xl font-bold text-ink dark:text-white">{c.value}</p></div>)}
      </section>

      {d.results_by_type.length > 0 && (
        <section className={box}>
          <h2 className="mb-3 font-semibold text-ink dark:text-white">Natiijooyinka</h2>
          <div className="flex flex-wrap gap-3 text-sm">
            {d.results_by_type.map(r => <div key={r.type} className="rounded-xl bg-mist px-3 py-2 dark:bg-slate-800"><b>{num(r.results)}</b> {r.label} · {usd(r.spend)}{r.cost_per_result != null && ` · ${usd(r.cost_per_result)}/mid`}</div>)}
          </div>
        </section>
      )}

      {warn.length > 0 && (
        <section role="alert" className="rounded-2xl border border-sun bg-sun/15 p-4 text-sm text-ink dark:text-slate-100">
          ⚠️ Lacag ayay ku baxday, click-na ma helin: {warn.map(c => `${c.campaign} (${usd(c.spend)})`).join(", ")}
        </section>
      )}

      {d.daily.length > 0 && (
        <section className={box}>
          <h2 className="mb-3 font-semibold text-ink dark:text-white">Kharashka maalin walba</h2>
          <div className="flex h-40 items-end gap-1 overflow-x-auto">
            {d.daily.map(x => (
              <div key={x.date} className="flex h-full min-w-[18px] flex-1 flex-col items-center justify-end" title={`${x.date}: ${usd(x.spend)} · ${num(x.clicks)} clicks${x.partial ? " (wali waa la xisaabinayaa)" : ""}`}>
                <div className={`w-full rounded-t ${x.partial ? "bg-glow/60" : "bg-brand"}`} style={{ height: `${Math.max(2, (x.spend / max) * 100)}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-xs text-slate-500"><span>{d.daily[0].date}</span><span>{d.daily[d.daily.length - 1].date}</span></div>
        </section>
      )}

      <section className={`${box} overflow-x-auto`}>
        <h2 className="mb-3 font-semibold text-ink dark:text-white">Campaigns ({camps.length})</h2>
        {camps.length === 0 ? <p className="text-sm text-slate-500">Xog lama helin muddadan.</p> : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase text-slate-500">
              <tr><th className="py-2">Campaign</th><th>Kharash</th><th>Natiijo</th><th>Qiimo/natiijo</th><th>Impr.</th><th>Clicks</th><th>CTR</th><th>CPC</th></tr>
            </thead>
            <tbody>
              {camps.map(c => (
                <tr key={`${c.ad_account}-${c.campaign}`} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-2 pr-2"><span className="font-medium text-ink dark:text-white">{c.campaign}</span><br /><span className="text-xs text-slate-500">{c.account_name || c.ad_account}</span></td>
                  <td>{usd(c.spend)}</td><td>{num(c.results)} {c.result_label}</td><td>{c.cost_per_result == null ? "–" : usd(c.cost_per_result)}</td>
                  <td>{num(c.impressions)}</td><td>{num(c.clicks)}</td><td>{c.ctr_percent == null ? "–" : `${c.ctr_percent}%`}</td><td>{c.cpc == null ? "–" : usd(c.cpc)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <p className="text-xs text-slate-500">Maanta tirooyinkeedu wali waa la xisaabinayaa. Xogtan waa isla tan Claude (OneStep Ads) iyo ChatGPT ay akhriyaan.</p>
    </div>
  );
}
