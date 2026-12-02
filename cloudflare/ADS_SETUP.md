# Meta ads reporting (read-only)

Daily at 06:00 Mogadishu the Worker reads campaign insights (last 30 days, today marked `*` partial) for each ad account and upserts them into D1 `ads_daily` — one row per account + campaign + day, so re-reads update instead of duplicating. Spend is stored in cents.

## Cloudflare variables (onestep-chat → Settings → Variables and Secrets)
| Name | Type | Value |
|---|---|---|
| `META_ADS_TOKEN` | Secret | System user `onestep-bot` token, **ads_read only**, expiration Never |
| `META_AD_ACCOUNTS` | Text | Ad account IDs, comma-separated, e.g. `3033545023656925,2303952919876084` |
| `ADS_REPORT_KEY` | Secret | Any long random text (20+ characters) — the report password |

`onestep-bot` must be assigned to each ad account with **View performance**.

## Use
- Read now: `https://onestep-chat.sayidcali934.workers.dev/ads/sync?key=ADS_REPORT_KEY`
- Report: `https://onestep-chat.sayidcali934.workers.dev/ads/report?key=ADS_REPORT_KEY` (`&from=2026-11-29&to=2026-11-29`, `&format=json`)

Compare a day with Ads Manager (same account, same date, same timezone). Errors per account appear at the bottom of the report and in Workers logs (`ads_sync_error`).
