// Server-side only. Reads the same report the Claude connector and ChatGPT Action read:
// Worker /ads/api/report → D1 ads_daily (synced from Meta every morning at 06:00 Mogadishu).
// Vercel env: ADS_API_KEY (same value as the Worker's ADS_API_KEY), optional ADS_API_URL.

export type AdsCampaign = {
  campaign: string; ad_account: string; account_name: string | null; objective: string | null;
  result_label: string; results: number; cost_per_result: number | null; spend: number;
  impressions: number; clicks: number; link_clicks: number; ctr_percent: number | null;
  cpc: number | null; cpm: number | null; days_with_data: number; includes_today: boolean;
};
export type AdsDay = { date: string; spend: number; impressions: number; clicks: number; results: number; partial: boolean };
export type AdsReport = {
  from: string; to: string; today_mogadishu: string;
  totals: { spend: number; impressions: number; clicks: number; ctr_percent: number | null };
  accounts: { ad_account: string; name: string | null; spend: number }[];
  results_by_type: { type: string; label: string; results: number; spend: number; cost_per_result: number | null }[];
  campaigns: AdsCampaign[];
  daily: AdsDay[];
  last_successful_sync: string | null;
};

const DEFAULT_URL = "https://onestep-chat.sayidcali934.workers.dev/ads/api/report";
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function cleanDate(v: unknown): string | undefined {
  return typeof v === "string" && DATE.test(v) ? v : undefined;
}

export async function getAdsReport(q: { from?: string; to?: string; campaign?: string; account?: string }):
  Promise<{ ok: true; data: AdsReport } | { ok: false; error: string }> {
  const key = (process.env.ADS_API_KEY || "").trim();
  if (key.length < 16) return { ok: false, error: "ADS_API_KEY lama dejin (Vercel → Settings → Environment Variables)." };
  let url: URL;
  try { url = new URL(process.env.ADS_API_URL || DEFAULT_URL); } catch { return { ok: false, error: "ADS_API_URL ma saxna." }; }
  if (url.protocol !== "https:") return { ok: false, error: "ADS_API_URL waa inuu HTTPS ahaadaa." };
  for (const [k, v] of Object.entries(q)) if (v) url.searchParams.set(k, v.slice(0, 80));
  try {
    const r = await fetch(url, { headers: { "X-API-Key": key }, cache: "no-store", signal: AbortSignal.timeout(20000) });
    if (r.status === 401) return { ok: false, error: "ADS_API_KEY-ga Vercel kuma eka kan Cloudflare." };
    if (!r.ok) return { ok: false, error: `Worker-ka wuu diiday (${r.status}).` };
    return { ok: true, data: await r.json() as AdsReport };
  } catch {
    return { ok: false, error: "Worker-ka lama gaarin. Dib isku day." };
  }
}

/** Ask the Worker to re-read today + yesterday from Meta (the Worker allows one sync per 5 minutes). */
export async function syncAdsNow(): Promise<{ ok: boolean; message: string }> {
  const key = (process.env.ADS_API_KEY || "").trim();
  if (key.length < 16) return { ok: false, message: "ADS_API_KEY lama dejin." };
  let url: URL;
  try { url = new URL(process.env.ADS_API_URL || DEFAULT_URL); } catch { return { ok: false, message: "ADS_API_URL ma saxna." }; }
  url.pathname = url.pathname.replace(/\/report$/, "/sync");
  url.search = "";
  try {
    const r = await fetch(url, { method: "POST", headers: { "X-API-Key": key }, cache: "no-store", signal: AbortSignal.timeout(25000) });
    const j = await r.json().catch(() => ({})) as { synced?: boolean; wait_seconds?: number; results?: { error: string | null }[] };
    if (r.status === 429 && j.wait_seconds) {
      const m = Math.ceil(j.wait_seconds / 60);
      return { ok: false, message: `Hadda ayaa la cusboonaysiiyay. Isku day ${m} daqiiqo kadib.` };
    }
    if (r.status === 404) return { ok: false, message: "Worker-ka weli lama deploy gareyn (Cloudflare)." };
    if (!r.ok) return { ok: false, message: `Worker-ka wuu diiday (${r.status}).` };
    const bad = (j.results || []).filter(x => x.error).length;
    return bad ? { ok: false, message: `${bad} account ayaa khalad ka dhacay. Isku day mar kale.` } : { ok: true, message: "La cusboonaysiiyay ✓" };
  } catch {
    return { ok: false, message: "Worker-ka lama gaarin. Dib isku day." };
  }
}
