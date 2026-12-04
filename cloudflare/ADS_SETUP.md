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

## Daily Trello report
Add `TRELLO_REPORT_LIST_ID` (Text) = the ID of a list such as **📊 Warbixino** (get it from `trello.com/1/boards/UJlmGBmH/lists?fields=name`).
Every morning after the sync a card is posted there: yesterday per campaign, last 7 days, and ⚠️ campaigns that spent $2+ with 0 clicks. One card per day.
Test now: `/ads/daily?key=ADS_REPORT_KEY`.

## Telegram (optional, same morning report)
1. Telegram → @BotFather → `/newbot` → name `OneStep Reports` → copy the token → Cloudflare secret `TELEGRAM_BOT_TOKEN` → Deploy.
2. Every person who should get the report opens the bot and presses **Start** (or add the bot to a group and send a message).
3. Open `/ads/telegram?key=ADS_REPORT_KEY` → copy the `id` values → `TELEGRAM_CHAT_ID` (Text, comma-separated) → Deploy.
4. Test: `/ads/telegram?key=ADS_REPORT_KEY&test=1` sends a test message; `/ads/daily?key=…` sends yesterday's report.

## ChatGPT (custom GPT Action)
1. Cloudflare secret `ADS_API_KEY` = a new long random key (20+ letters/numbers, different from ADS_REPORT_KEY) → Deploy.
2. ChatGPT → Explore GPTs → your GPT (e.g. OneStep AI) → Edit → Configure → **Create new action**.
3. Schema → **Import from URL**: `https://onestep-chat.sayidcali934.workers.dev/ads/openapi.json`
4. Authentication → **API Key** → Auth type **Custom** → header name `X-API-Key` → paste ADS_API_KEY → Save.
5. Add to the GPT instructions: "When asked for an ads/xayeysiis report, call getAdsReport (dates YYYY-MM-DD, Mogadishu time) and write the report in Somali: totals, best and worst campaigns by CTR, daily trend, and warnings. Today's numbers are partial."
6. Privacy (optional field): `https://onestepdigital.co/privacy-policy`
To revoke ChatGPT's access, change ADS_API_KEY in Cloudflare.

## Claude (custom connector, remote MCP) — works on Claude Free/Pro
1. Cloudflare secret `ADS_MCP_KEY` = a new random key (15+ letters/numbers, different from the others) → Deploy.
2. Claude → Customize → Connectors → Add → Custom → Web. Name: `OneStep Ads`. URL: `https://onestep-chat.sayidcali934.workers.dev/mcp/ADS_MCP_KEY` → Add (no OAuth).
3. In a chat: "report xayeysiiska 7-dii maalmood ii diyaari". Claude calls `get_ads_report` (read-only).
The secret is in the URL: anyone with the full URL can read the report. To revoke, change ADS_MCP_KEY.

## Monthly Trello cards (for ChatGPT's Trello connector)
In `TRELLO_REPORT_LIST_ID` the bot keeps: **📘 Qaabka Warbixinta** (report guide), **🗂 <Month> · Dhammaan koontooyinka** (month overview) and **📈 <Month> · <campaign>** (one per campaign, KPIs + daily table + data block). Updated every morning in place; last month is finalised during the first 3 days. Build a month now: `/ads/trello?key=ADS_REPORT_KEY&month=2026-11`.

## Admin dashboard — onestepdigital.co/admin
Same data as Claude and ChatGPT (Worker `/ads/api/report` → D1), behind a password; no daily link.
Vercel → Project → Settings → Environment Variables (Production), then **Redeploy**:
| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | Login password, 16+ characters |
| `ADMIN_SESSION_SECRET` | Random text, 32+ characters (change it to log everyone out) |
| `ADS_API_KEY` | The same value as the Worker's `ADS_API_KEY` secret (the ChatGPT one) |
| `ADMIN_CLIENTS` | Optional, client buttons: `Binu Khalifa,Deegan,Tigaadsan` |

Login lasts 14 days. **Koobiyee codsiga Claude** copies a request for the current client and dates to paste into Claude (OneStep Ads connector).
